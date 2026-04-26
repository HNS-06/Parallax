import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { InkCard } from '../ui/InkCard';

export function NeuralMap() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 800;
    const height = 500;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const nodes = [
      { id: "Root", group: 1 },
      { id: "Agent: Researcher", group: 2 },
      { id: "Agent: Devil", group: 2 },
      { id: "Agent: FactCheck", group: 2 },
      { id: "Node A", group: 3 },
      { id: "Node B", group: 3 },
      { id: "Node C", group: 3 },
      { id: "Node D", group: 3 },
      { id: "Node E", group: 3 },
    ];

    const links = [
      { source: "Root", target: "Agent: Researcher" },
      { source: "Root", target: "Agent: Devil" },
      { source: "Root", target: "Agent: FactCheck" },
      { source: "Agent: Researcher", target: "Node A" },
      { source: "Agent: Researcher", target: "Node B" },
      { source: "Agent: Devil", target: "Node C" },
      { source: "Agent: FactCheck", target: "Node D" },
      { source: "Agent: FactCheck", target: "Node E" },
      { source: "Node A", target: "Node C" },
    ];

    const simulation = d3.forceSimulation(nodes as any)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg.append("g")
      .attr("stroke", "#0D0D0D")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", 2);

    const node = svg.append("g")
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", (d: any) => d.group === 1 ? 12 : d.group === 2 ? 8 : 5)
      .attr("fill", (d: any) => {
        if (d.id.includes("Researcher")) return "#FFD60A";
        if (d.id.includes("Devil")) return "#FF4D6D";
        if (d.id.includes("FactCheck")) return "#00F5D4";
        return "#FFFFFF";
      })
      .attr("stroke", "#0D0D0D")
      .attr("stroke-width", 2);

    node.append("title").text((d: any) => d.id);

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("cx", (d: any) => d.x)
        .attr("cy", (d: any) => d.y);
    });

  }, []);

  return (
    <div className="max-w-5xl mx-auto py-10">
      <div className="mb-12">
        <h2 className="font-display text-5xl mb-2">NEURAL ARCHITECTURE</h2>
        <p className="font-mono text-xs text-ink/40 uppercase tracking-widest">Global Agent Connectivity Map // Live Nodes</p>
      </div>
      
      <InkCard className="bg-white overflow-hidden p-0 h-[600px] flex items-center justify-center relative">
        <div className="absolute top-6 left-6 flex flex-col gap-2">
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-agent-researcher border border-ink" />
                <span className="font-mono text-[10px] font-bold">RESEARCHER</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-agent-devil border border-ink" />
                <span className="font-mono text-[10px] font-bold">DEVIL'S ADVOCATE</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-agent-factcheck border border-ink" />
                <span className="font-mono text-[10px] font-bold">FACT CHECKER</span>
            </div>
        </div>
        <svg 
            ref={svgRef} 
            width="100%" 
            height="100%" 
            viewBox="0 0 800 600" 
            className="cursor-crosshair"
        />
        <div className="absolute bottom-6 right-6 font-mono text-[9px] text-ink/20 font-black uppercase text-right leading-relaxed">
            RECURSIVE HEURISTIC MAPPING ACTIVE<br />
            LATENCY: 12MS // NODES: 85,204
        </div>
      </InkCard>
    </div>
  );
}
