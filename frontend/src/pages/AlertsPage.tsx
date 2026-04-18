import { motion } from 'framer-motion';
import { ShieldAlert } from 'lucide-react';
import { useMemo } from 'react';
import { useTelemetry } from '../providers/TelemetryProvider';

export default function AlertsPage() {
  const { data, alertsCount } = useTelemetry();

  const alerts = useMemo(
    () =>
      data
        .filter((d) => (d.ddos?.probability ?? 0) >= 0.75)
        .slice(-50)
        .reverse(),
    [data],
  );

  return (
    <div className="space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between rounded-2xl border border-slate-700 bg-slate-900/60 p-5"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-rose-500/20 p-3">
            <ShieldAlert className="h-5 w-5 text-rose-300" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Threat Timeline</p>
            <h2 className="text-xl font-semibold">Autonomous Detection Alerts</h2>
          </div>
        </div>
        <p className="rounded-full border border-rose-400/40 bg-rose-500/10 px-4 py-1 text-sm text-rose-200">
          Critical alerts: {alertsCount}
        </p>
      </motion.div>

      <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900/60">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-slate-800/70 text-slate-300">
            <tr>
              <th className="px-4 py-3 font-medium">Timestamp</th>
              <th className="px-4 py-3 font-medium">Flow</th>
              <th className="px-4 py-3 font-medium">Risk</th>
              <th className="px-4 py-3 font-medium">Predicted Latency</th>
              <th className="px-4 py-3 font-medium">Reason</th>
            </tr>
          </thead>
          <tbody>
            {alerts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No alert events yet. Stream traffic to populate this feed.
                </td>
              </tr>
            ) : (
              alerts.map((event) => {
                const probability = event.ddos?.probability ?? 0;
                const isCritical = probability >= 0.9;
                return (
                  <tr key={`${event.flow_id}-${event.timestamp}`} className="border-t border-slate-800/80">
                    <td className="px-4 py-3 text-slate-300">
                      {new Date(event.timestamp * 1000).toLocaleTimeString()}
                    </td>
                    <td className="px-4 py-3 text-slate-100">{event.flow_id}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          isCritical
                            ? 'bg-rose-500/20 text-rose-200'
                            : 'bg-amber-500/20 text-amber-200'
                        }`}
                      >
                        {(probability * 100).toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{(event.qos?.mu ?? 0).toFixed(2)} ms</td>
                    <td className="px-4 py-3 text-slate-400">{event.reason ?? 'N/A'}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
