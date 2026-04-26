import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import Groq from "groq-sdk";
import { AGENTS } from "./src/lib/agents"; // tsx handles .ts resolution

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

function getGroqClient(req: express.Request) {
  const customKey = req.headers['x-groq-key'];
  if (customKey && typeof customKey === 'string') {
    return new Groq({ apiKey: customKey });
  }
  return groq;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  
  // Agent Research is moved below so it doesn't catch specific paths like 'entities'

  // 2. Synthesis
  app.post("/api/research/synthesize", async (req, res) => {
    const { query, researcherOutput, devilOutput, factcheckOutput } = req.body;
    const groqClient = getGroqClient(req);
    
    const context = `
      RESEARCHER: ${researcherOutput}
      DEVIL'S ADVOCATE: ${devilOutput}
      FACT CHECKER: ${factcheckOutput}
    `;

    try {
      const stream = await groqClient.chat.completions.create({
        messages: [
          { 
            role: "system", 
            content: "You are a master synthesizer. You receive research from 3 specialist agents: a Researcher, a Devil's Advocate, and a Fact Checker. Synthesize their outputs into a single, balanced, actionable intelligence report. Structure: 1 key thesis paragraph, then KEY FINDINGS as bullet points, then CONFIDENCE ASSESSMENT."
          },
          { role: "user", content: `TOPIC: ${query}\n\nINPUTS:\n${context}` },
        ],
        model: "llama-3.3-70b-versatile",
        stream: true,
      });

      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      for await (const chunk of stream) {
        res.write(chunk.choices[0]?.delta?.content || "");
      }
      res.end();
    } catch (error) {
      res.status(500).send("Synthesis failed");
    }
  });

  // 3. Conflict Detection
  app.post("/api/research/conflict", async (req, res) => {
    const { researcherOutput, devilOutput } = req.body;
    const groqClient = getGroqClient(req);

    try {
      const completion = await groqClient.chat.completions.create({
        messages: [
          { 
            role: "system", 
            content: "Compare these two research outputs. Identify specific sentences that directly contradict each other. Return EXCLUSIVELY a JSON array: [{\"sentenceA\": \"...\", \"sentenceB\": \"...\", \"severity\": \"low\"|\"medium\"|\"high\", \"topic\": \"...\"}]. Return empty array [] if no conflicts. No preamble."
          },
          { role: "user", content: `RESEARCHER:\n${researcherOutput}\n\nDEVIL'S ADVOCATE:\n${devilOutput}` },
        ],
        model: "llama-3.1-8b-instant",
        response_format: { type: "json_object" },
      });

      const content = completion.choices[0].message.content;
      res.json(JSON.parse(content || "{\"conflicts\": []}"));
    } catch (error) {
      res.status(500).json({ conflicts: [] });
    }
  });

  // 4. Entities for Neural Map
  app.post("/api/research/entities", async (req, res) => {
    const { synthesis, allOutputs } = req.body;
    const groqClient = getGroqClient(req);

    try {
      const completion = await groqClient.chat.completions.create({
        messages: [
          { 
            role: "system", 
            content: "Extract a knowledge graph from this research. Return EXCLUSIVELY a JSON object with: nodes (array of {id, label, type: 'concept'|'claim'|'source'|'conflict', agentId}) and edges (array of {source, target, weight: 0-1, label}). Max 20 nodes, 30 edges. No preamble."
          },
          { role: "user", content: `RESEARCH:\n${synthesis}\n\nAGENT OUTPUTS:\n${JSON.stringify(allOutputs)}` },
        ],
        model: "llama-3.1-8b-instant",
        response_format: { type: "json_object" },
      });

      res.json(JSON.parse(completion.choices[0].message.content || '{"nodes": [], "edges": []}'));
    } catch (error) {
      res.status(500).json({ nodes: [], edges: [] });
    }
  });

  // 5. Reasoning Chain for Deep Dive
  app.post("/api/research/reasoning", async (req, res) => {
    const { query, output, agentId } = req.body;
    const groqClient = getGroqClient(req);

    try {
      const completion = await groqClient.chat.completions.create({
        messages: [
          { 
            role: "system", 
            content: `You are the ${agentId.toUpperCase()} agent. Break down your reasoning process for this research query into 4-5 sequential steps. Return EXCLUSIVELY a JSON object: {"steps": [{"step": 1, "title": "Step Name", "description": "Short explanation"}]}. No preamble.`
          },
          { role: "user", content: `QUERY: ${query}\n\nYOUR OUTPUT: ${output}` },
        ],
        model: "llama-3.1-8b-instant",
        response_format: { type: "json_object" },
      });

      res.json(JSON.parse(completion.choices[0].message.content || '{"steps": []}'));
    } catch (error) {
      res.status(500).json({ steps: [] });
    }
  });

  // 1. Streaming Agent Research (Moved to bottom to avoid catching specific routes like 'entities')
  app.post("/api/research/:agentId", async (req, res) => {
    const { agentId } = req.params;
    const { query, depth } = req.body;
    const agent = AGENTS[agentId];
    const groqClient = getGroqClient(req);

    if (!agent) {
      return res.status(404).send("Agent not found");
    }

    const tokenBudgets = {
      quick: agent.maxTokens * 0.5,
      deep: agent.maxTokens * 1.0,
      exhaustive: Math.min(agent.maxTokens * 1.5, 4096),
    };

    const maxTokens = Math.round(tokenBudgets[depth as keyof typeof tokenBudgets] || agent.maxTokens);

    try {
      const stream = await groqClient.chat.completions.create({
        messages: [
          { role: "system", content: agent.prompt },
          { role: "user", content: `RESEARCH TOPIC: ${query}` },
        ],
        model: "llama-3.3-70b-versatile",
        max_tokens: maxTokens,
        stream: true,
      });

      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Transfer-Encoding", "chunked");

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        res.write(content);
      }
      res.end();
    } catch (error) {
      console.error("Groq Error:", error);
      res.status(500).send("Intelligence extraction failed");
    }
  });

  // Vite middleware for development
  let serverApp;
  if (process.env.NODE_ENV !== "production") {
    // Import http here to avoid top-level issues
    const http = await import('http');
    serverApp = http.createServer(app);
    
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: { server: serverApp }
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    serverApp = app;
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  serverApp.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
