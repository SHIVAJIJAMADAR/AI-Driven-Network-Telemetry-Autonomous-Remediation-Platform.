import { motion } from 'framer-motion';
import { Activity, AlertTriangle, HardDrive, Network } from 'lucide-react';
import AlertPanel from '../components/AlertPanel';
import AnimatedMetric from '../components/AnimatedMetric';
import NetworkQualityPanel from '../components/NetworkQualityPanel';
import PacketFlowChart from '../components/PacketFlowChart';
import QoSChart from '../components/QoSChart';
import SystemStatusCards from '../components/SystemStatusCards';
import TrafficPulseChart from '../components/TrafficPulseChart';
import { useTelemetry } from '../providers/TelemetryProvider';
import { Link } from 'react-router-dom';

const cardMotion = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const { data } = useTelemetry();
  const latest = data[data.length - 1];
  const ddosProb = latest?.ddos?.probability ?? 0;

  return (
    <div className="space-y-6">
      <SystemStatusCards />
      <NetworkQualityPanel latest={latest} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <motion.article
          variants={cardMotion}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.05 }}
          className="rounded-2xl border border-slate-700 bg-slate-900/60 p-5"
        >
          <div className="mb-3 flex items-center gap-2 text-cyan-300">
            <Activity className="h-4 w-4" />
            <p className="text-sm uppercase tracking-widest">Rate</p>
          </div>
          <p className="text-3xl font-semibold">
            <AnimatedMetric value={latest?.metrics?.rate ?? 0} decimals={2} />
          </p>
          <p className="text-xs text-slate-400">Packets per second</p>
        </motion.article>

        <motion.article
          variants={cardMotion}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-slate-700 bg-slate-900/60 p-5"
        >
          <div className="mb-3 flex items-center gap-2 text-violet-300">
            <HardDrive className="h-4 w-4" />
            <p className="text-sm uppercase tracking-widest">Utilization</p>
          </div>
          <p className="text-3xl font-semibold">
            <AnimatedMetric value={latest?.metrics?.utilization ?? 0} decimals={2} suffix="%" />
          </p>
          <p className="text-xs text-slate-400">Link utilization</p>
        </motion.article>

        <motion.article
          variants={cardMotion}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.15 }}
          className="rounded-2xl border border-slate-700 bg-slate-900/60 p-5"
        >
          <div className="mb-3 flex items-center gap-2 text-sky-300">
            <Network className="h-4 w-4" />
            <p className="text-sm uppercase tracking-widest">Predicted Latency</p>
          </div>
          <p className="text-3xl font-semibold">
            <AnimatedMetric value={latest?.qos?.mu ?? 0} decimals={2} suffix=" ms" />
          </p>
          <p className="text-xs text-slate-400">BR-LSTM forecast</p>
        </motion.article>

        <motion.article
          variants={cardMotion}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.2 }}
          className={`rounded-2xl border p-5 ${
            ddosProb > 0.9
              ? 'border-rose-500/70 bg-rose-500/10'
              : 'border-slate-700 bg-slate-900/60'
          }`}
        >
          <div className="mb-3 flex items-center gap-2 text-rose-300">
            <AlertTriangle className="h-4 w-4" />
            <p className="text-sm uppercase tracking-widest">DDoS Probability</p>
          </div>
          <p className="text-3xl font-semibold">
            <AnimatedMetric value={ddosProb * 100} decimals={2} suffix="%" />
          </p>
          <p className="text-xs text-slate-400">CNN-BiLSTM risk score</p>
        </motion.article>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.35 }}
        >
          <TrafficPulseChart data={data} />
        </motion.section>
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.35 }}
        >
          <PacketFlowChart data={data} />
        </motion.section>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_360px]">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.35 }}
          className="space-y-4"
        >
          <QoSChart data={data} />
          <div className="panel-elevated rounded-2xl border border-slate-700 bg-slate-900/60 p-5">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Deep-Dive Views</p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-100">Topology and Backend Stream Visualizer</h3>
            <p className="mt-2 text-sm text-slate-300">
              Open the dedicated Network Lab page for full-screen GNN topology maps, packet event feed, and Kafka-to-AI
              animation lanes.
            </p>
            <Link
              to="/app/lab"
              className="ui-btn ui-btn-secondary mt-4 px-4 py-2 text-sm"
            >
              Open Network Lab
            </Link>
          </div>
        </motion.section>

        <motion.aside
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.35 }}
          className="space-y-4"
        >
          <AlertPanel data={data} />
        </motion.aside>
      </div>
    </div>
  );
}
