import { motion } from 'framer-motion';
import BackendFlowVisualizer from '../components/BackendFlowVisualizer';
import NetworkTopologyMap from '../components/NetworkTopologyMap';
import PacketEventFeed from '../components/PacketEventFeed';
import { useTelemetry } from '../providers/TelemetryProvider';

export default function NetworkLabPage() {
  const { data } = useTelemetry();

  return (
    <div className="space-y-5">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-cyan-400/25 bg-[linear-gradient(140deg,rgba(14,165,233,0.22),rgba(2,6,23,0.9))] p-6"
      >
        <p className="text-xs uppercase tracking-[0.22em] text-cyan-100/80">Operational Lab</p>
        <h2 className="mt-2 text-3xl font-semibold text-slate-50">Topology + Data Movement Visualizer</h2>
        <p className="mt-2 text-slate-300">
          Dedicated canvas for GNN topology signals and packet stream movement across Digital Twin, Kafka, AI, and UI.
        </p>
      </motion.section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <NetworkTopologyMap data={data} />
        </motion.section>

        <motion.aside
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.09 }}
          className="space-y-4"
        >
          <PacketEventFeed data={data} />
        </motion.aside>
      </div>

      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
        <BackendFlowVisualizer data={data} />
      </motion.section>
    </div>
  );
}
