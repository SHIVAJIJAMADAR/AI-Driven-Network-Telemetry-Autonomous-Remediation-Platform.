import React, { useEffect, useRef, useMemo } from 'react';
import G6, { Graph } from '@antv/g6';
import { TelemetryData } from '../hooks/useTelemetrySocket';

interface TopologyGraphProps {
  data: TelemetryData[];
}

const TopologyGraph: React.FC<TopologyGraphProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<Graph | null>(null);

  // Latest RCA findings
  const latestRCA = useMemo(() => {
    return data.findLast((d) => d.rca !== undefined);
  }, [data]);

  useEffect(() => {
    if (!containerRef.current) return;

    if (!graphRef.current) {
      const graph = new G6.Graph({
        container: containerRef.current,
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
        modes: {
          default: ['drag-canvas', 'zoom-canvas', 'drag-node'],
        },
        layout: {
          type: 'dagre',
          rankdir: 'LR',
          nodesep: 50,
          ranksep: 100,
        },
        defaultNode: {
          size: 40,
          style: {
            fill: '#1e293b',
            stroke: '#475569',
            lineWidth: 2,
          },
          labelCfg: {
            style: {
              fill: '#f1f5f9',
              fontSize: 12,
            },
          },
        },
        defaultEdge: {
          style: {
            stroke: '#334155',
            lineWidth: 1,
            endArrow: {
              path: G6.Arrow.vee(10, 10, 10),
              d: 10,
            },
          },
        },
      });

      // Initial data setup
      const initialData = {
        nodes: [
          { id: 'spine1', label: 'Spine 1' },
          { id: 'spine2', label: 'Spine 2' },
          { id: 'leaf1', label: 'Leaf 1' },
          { id: 'leaf2', label: 'Leaf 2' },
          { id: 'leaf3', label: 'Leaf 3' },
          { id: 'leaf4', label: 'Leaf 4' },
        ],
        edges: [
          { source: 'leaf1', target: 'spine1' },
          { source: 'leaf1', target: 'spine2' },
          { source: 'leaf2', target: 'spine1' },
          { source: 'leaf2', target: 'spine2' },
          { source: 'leaf3', target: 'spine1' },
          { source: 'leaf3', target: 'spine2' },
          { source: 'leaf4', target: 'spine1' },
          { source: 'leaf4', target: 'spine2' },
        ],
      };

      graph.data(initialData);
      graph.render();
      graphRef.current = graph;
    }

    const handleResize = () => {
      if (containerRef.current && graphRef.current) {
        graphRef.current.changeSize(
          containerRef.current.clientWidth,
          containerRef.current.clientHeight
        );
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update styling based on RCA
  useEffect(() => {
    if (!graphRef.current || !latestRCA?.rca) return;

    const rootCauseNodeId = latestRCA.rca.root_cause_node;
    const nodes = graphRef.current.getNodes();

    nodes.forEach((node) => {
      const model = node.getModel();
      if (model.id === rootCauseNodeId) {
        // Highlight root cause node in amber-500
        graphRef.current?.updateItem(node, {
          style: {
            fill: '#f59e0b',
            stroke: '#fbbf24',
            shadowColor: '#f59e0b',
            shadowBlur: 20,
          },
        });
      } else {
        // Reset others
        graphRef.current?.updateItem(node, {
          style: {
            fill: '#1e293b',
            stroke: '#475569',
            shadowBlur: 0,
          },
        });
      }
    });
  }, [latestRCA]);

  return (
    <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 h-[600px] w-full">
      <h2 className="text-slate-400 font-medium mb-4">GNN Root Cause Topology</h2>
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};

export default React.memo(TopologyGraph);
