import React, { useEffect, useRef, useState } from 'react';
import { useResearchStore } from '../../store/useResearchStore';
import * as d3 from 'd3';
import { Network, ZoomIn, ZoomOut, RotateCcw, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AGENTS } from '../../lib/agents';
import { cn } from '../../lib/utils';
import { InkCard } from '../ui/InkCard';
import { toast } from '../../store/useToastStore';

interface Node extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  type: 'concept' | 'claim' | 'source' | 'conflict' | 'query';
  agentId?: string;
  x?: number;
  y?: number;
}

interface Edge extends d3.SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  weight: number;
  label?: string;
}

export function NeuralMapScreen() {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const currentSession = useResearchStore(state => state.currentSession);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [data, setData] = useState<{ nodes: Node[], edges: Edge[] }>({ nodes: [], edges: [] });

  // Fetch entities from AI
  useEffect(() => {
    async function fetchEntities() {
      if (!currentSession?.synthesis) {
        toast.info('Run a research query first to generate the Neural Map.', 'No Data');
        return;
      }
      try {
        const response = await fetch('/api/research/entities', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-groq-key': localStorage.getItem('GROQ_API_KEY') || ''
          },
          body: JSON.stringify({ synthesis: currentSession.synthesis, allOutputs: currentSession.outputs }),
        });
        const result = await response.json();
        const centerNode: Node = { id: 'query-root', label: currentSession.query, type: 'query' };
        const nodes = [centerNode, ...(result.nodes || [])];
        const edges = (result.edges || []).map((e: any) => ({
          ...e,
          source: nodes.find(n => n.id === e.source) ? e.source : 'query-root',
          target: nodes.find(n => n.id === e.target) ? e.target : nodes[0]?.id,
        }));
        setData({ nodes, edges });
        toast.success(`Mapped ${nodes.length} nodes from synthesis.`, 'Neural Map');
      } catch {
        toast.error('Failed to load neural map data.', 'Error');
      }
    }
    fetchEntities();
  }, [currentSession]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || data.nodes.length === 0) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    svg.selectAll('*').remove();

    const g = svg.append('g');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    zoomRef.current = zoom;
    svg.call(zoom as any);

    const simulation = d3.forceSimulation<Node>(data.nodes)
      .force('link', d3.forceLink<Node, Edge>(data.edges).id(d => d.id).distance(150))
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(60));

    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(data.edges)
      .enter().append('line')
      .attr('stroke', '#0D0D0D')
      .attr('stroke-width', d => (d.weight || 0.5) * 4)
      .attr('stroke-opacity', 0.2);

    const node = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(data.nodes)
      .enter().append('g')
      .on('click', (event, d) => {
        event.stopPropagation();
        setSelectedNode(d);
      })
      .call(d3.drag<SVGGElement, Node>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on('drag', (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        }) as any);

    // Node representation
    node.each(function(d) {
      const el = d3.select(this);
      
      if (d.type === 'query') {
        el.append('circle')
          .attr('r', 40)
          .attr('fill', '#FFD60A')
          .attr('stroke', '#0D0D0D')
          .attr('stroke-width', 3);
      } else if (d.type === 'conflict') {
        el.append('polygon')
          .attr('points', '0,-25 21.65,-12.5 21.65,12.5 0,25 -21.65,12.5 -21.65,-12.5')
          .attr('fill', '#fff')
          .attr('stroke', '#EF4444')
          .attr('stroke-width', 2);
      } else if (d.type === 'source') {
        el.append('rect')
          .attr('width', 30)
          .attr('height', 30)
          .attr('transform', 'rotate(45) translate(-15,-15)')
          .attr('fill', '#fafafa')
          .attr('stroke', '#0D0D0D')
          .attr('stroke-width', 1.5);
      } else {
        el.append('circle')
          .attr('r', 25)
          .attr('fill', '#fff')
          .attr('stroke', '#0D0D0D')
          .attr('stroke-width', 1.5);
      }

      // Add agent dot
      if (d.agentId && AGENTS[d.agentId]) {
        el.append('circle')
          .attr('r', 4)
          .attr('cx', 20)
          .attr('cy', -20)
          .attr('fill', AGENTS[d.agentId].color)
          .attr('stroke', '#0D0D0D')
          .attr('stroke-width', 1);
      }
    });

    node.append('text')
      .attr('dy', d => d.type === 'query' ? 5 : 40)
      .attr('text-anchor', 'middle')
      .attr('font-family', 'Inter, sans-serif')
      .attr('font-size', '10px')
      .attr('font-weight', d => d.type === 'query' || d.type === 'conflict' ? 'bold' : 'normal')
      .attr('fill', '#0D0D0D')
      .text(d => d.label.length > 25 ? d.label.substring(0, 22) + '...' : d.label);

    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as Node).x!)
        .attr('y1', d => (d.source as Node).y!)
        .attr('x2', d => (d.target as Node).x!)
        .attr('y2', d => (d.target as Node).y!);

      node
        .attr('transform', d => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [data]);

  const handleReset = () => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current)
        .transition().duration(750)
        .call(zoomRef.current.transform, d3.zoomIdentity);
    }
  };

  const handleZoom = (direction: 'in' | 'out') => {
    if (!svgRef.current || !zoomRef.current) return;
    d3.select(svgRef.current)
      .transition().duration(300)
      .call(zoomRef.current.scaleBy, direction === 'in' ? 1.4 : 0.7);
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-canvas/30 overflow-hidden halftone-bg opacity-100">
      <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing" onClick={() => setSelectedNode(null)} />

      {/* Title */}
      <div className="absolute top-10 left-10 pointer-events-none">
        <h2 className="font-display text-4xl tracking-tighter uppercase mb-1">// Neural Map</h2>
        <p className="font-mono text-[10px] tracking-widest text-ink/30 font-black uppercase">Cognitive Knowledge Graph Visualization</p>
      </div>

      {/* Controls */}
      <div className="absolute top-10 right-10 flex flex-col gap-3">
        <div className="bg-white border-2 border-ink shadow-comic-sm flex flex-col p-1">
          <button onClick={() => handleZoom('in')}  className="p-2 hover:bg-zinc-50 transition-colors border-b border-ink/10"><ZoomIn  className="w-4 h-4" /></button>
          <button onClick={() => handleZoom('out')} className="p-2 hover:bg-zinc-50 transition-colors"><ZoomOut className="w-4 h-4" /></button>
        </div>
        <button onClick={handleReset} className="bg-white border-2 border-ink p-2 shadow-comic-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all">
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-10 left-10 bg-white/80 backdrop-blur-md p-4 border-2 border-ink shadow-comic-sm">
        <div className="flex gap-6">
          <LegendItem label="Concept" color="#fff" shape="circle" />
          <LegendItem label="Conflict" color="#EF4444" shape="hexagon" />
          <LegendItem label="Source" color="#fafafa" shape="diamond" />
          <LegendItem label="Query" color="#FFD60A" shape="circle" />
        </div>
      </div>

      {/* Node Panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="absolute bottom-10 right-10 w-96"
          >
            <InkCard className="p-6 bg-white shadow-comic-lg" accentColor={selectedNode.agentId ? AGENTS[selectedNode.agentId].color : '#0D0D0D'}>
              <div className="flex justify-between items-start mb-4">
                <div className="px-2 py-0.5 bg-ink text-canvas font-mono text-[8px] font-black uppercase tracking-widest leading-none">
                  NODE TYPE: {selectedNode.type}
                </div>
                {selectedNode.agentId && (
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[8px] font-black uppercase text-ink/30">Extracted by</span>
                    <div 
                      className="px-2 py-0.5 font-display text-[8px] tracking-widest uppercase border border-ink"
                      style={{ backgroundColor: AGENTS[selectedNode.agentId].color }}
                    >
                      {AGENTS[selectedNode.agentId].name}
                    </div>
                  </div>
                )}
              </div>
              
              <h3 className="font-display text-2xl tracking-tighter uppercase mb-4 leading-none">
                {selectedNode.label}
              </h3>
              
              <p className="font-body text-sm text-ink/60 leading-relaxed mb-6 italic">
                {selectedNode.type === 'conflict' 
                  ? "This node represents a direct contradiction in logic between agent intelligence streams."
                  : "Conceptual entity extracted from synthesis layer to map relational dependencies."}
              </p>

              <div className="flex gap-3">
                <button className="flex-1 py-2 bg-ink text-white font-display text-[9px] tracking-widest uppercase hover:bg-zinc-800 transition-all">
                  Inspect Source
                </button>
                <button className="p-2 border-2 border-ink hover:bg-zinc-50 transition-all">
                  <Info className="w-4 h-4" />
                </button>
              </div>
            </InkCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LegendItem({ label, color, shape }: { label: string, color: string, shape: string }) {
  return (
    <div className="flex items-center gap-2">
      <div 
        className={cn(
          "w-3 h-3 border border-ink",
          shape === 'circle' && 'rounded-full',
          shape === 'diamond' && 'rotate-45'
        )} 
        style={{ backgroundColor: color }}
      />
      <span className="font-mono text-[9px] font-black uppercase text-ink tracking-widest">{label}</span>
    </div>
  );
}
