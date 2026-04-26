import jsPDF from 'jspdf';
import { ResearchSession, AgentId } from '../types';
import { AGENTS } from './agents';

export function exportToPDF(session: ResearchSession): void {
  const doc = new jsPDF();
  let y = 20;

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.text('PARALLAX', 20, y);
  y += 10;
  
  doc.setFontSize(12);
  doc.text('MULTI-AGENT RESEARCH REPORT', 20, y);
  y += 15;

  // Query info
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  doc.line(20, y, 190, y);
  y += 10;

  doc.setFontSize(14);
  doc.text('Primary Query:', 20, y);
  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  const queryLines = doc.splitTextToSize(session.query, 170);
  doc.text(queryLines, 20, y);
  y += (queryLines.length * 6) + 10;

  doc.text(`Timestamp: ${new Date(session.createdAt).toLocaleString()}`, 20, y);
  doc.text(`Research Depth: ${session.depth.toUpperCase()}`, 130, y);
  y += 15;

  // Synthesis
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('// FINAL SYNTHESIS', 20, y);
  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const synthLines = doc.splitTextToSize(session.synthesis, 170);
  doc.text(synthLines, 20, y);
  y += (synthLines.length * 5) + 20;

  // Agent Outputs
  session.outputs.filter(o => o.agentId !== 'synthesizer').forEach(output => {
    if (y > 250) {
      doc.addPage();
      y = 20;
    }

    const agent = AGENTS[output.agentId];
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(`> ${agent.codename.toUpperCase()} | Confidence: ${output.confidence}%`, 20, y);
    y += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const contentLines = doc.splitTextToSize(output.content, 170);
    doc.text(contentLines, 20, y);
    y += (contentLines.length * 4.5) + 15;
  });

  // Footer on each page
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(`Page ${i} of ${pageCount} | PARALLAX SECURE REPORT`, 105, 290, { align: 'center' });
  }

  doc.save(`parallax-report-${session.id.substring(0, 8)}.pdf`);
}

export function exportToMarkdown(session: ResearchSession): string {
  let md = `# PARALLAX RESEARCH REPORT\n\n`;
  md += `**Query:** ${session.query}\n`;
  md += `**Date:** ${new Date(session.createdAt).toLocaleString()}\n`;
  md += `**Depth:** ${session.depth}\n\n`;
  
  md += `## FINAL SYNTHESIS\n\n`;
  md += `${session.synthesis}\n\n`;
  
  md += `---\n\n`;
  
  session.outputs.filter(o => o.agentId !== 'synthesizer').forEach(output => {
    const agent = AGENTS[output.agentId];
    md += `## Agent: ${agent.codename} (${agent.name})\n`;
    md += `**Confidence Score:** ${output.confidence}%\n\n`;
    md += `${output.content}\n\n`;
    
    if (output.sources.length > 0) {
      md += `### Sources Used\n`;
      output.sources.forEach(s => {
        md += `- [${s.title}](${s.url}) (${s.domain}) - Relevance: ${s.relevance}%\n`;
      });
      md += `\n`;
    }
    
    md += `---\n\n`;
  });
  
  return md;
}
