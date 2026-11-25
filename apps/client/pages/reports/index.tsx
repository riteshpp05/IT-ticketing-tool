import { useState, useEffect } from "react";
import { getCookie } from "cookies-next";
import { 
  BarChart3, 
  TrendingUp, 
  ShieldCheck, 
  Clock, 
  Users, 
  Building2,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";

export default function EnterpriseReports() {
  const token = getCookie("session");
  const [metrics, setMetrics] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMetrics() {
      try {
        const res = await fetch(`/api/v1/reports/metrics`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((r) => r.json());
        setMetrics(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadMetrics();
  }, [token]);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-md border border-blue-200 dark:border-blue-900/50">
            Executive Analytics &amp; Performance
          </span>
          <span className="text-xs text-slate-400">ServiceHub Analytics</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-2">
          ITSM Service Desk Reports &amp; SLA Adherence
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          High-level operational metrics, ticket resolution throughput, and department workload distribution.
        </p>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Volume</span>
          <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {loading ? "—" : metrics?.kpis?.totalTickets ?? 0}
          </div>
          <span className="text-xs text-emerald-600 mt-1 inline-block">Active Corporate Lifetime</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">SLA Adherence Rate</span>
          <div className="text-3xl font-bold text-blue-600 mt-2">
            {loading ? "—" : `${metrics?.kpis?.slaComplianceRate ?? 100}%`}
          </div>
          <span className="text-xs text-slate-400 mt-1 inline-block">Target Benchmark: 95.0%</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Resolution Rate</span>
          <div className="text-3xl font-bold text-emerald-600 mt-2">
            {loading ? "—" : `${metrics?.kpis?.resolutionRate ?? 0}%`}
          </div>
          <span className="text-xs text-slate-400 mt-1 inline-block">Closed vs. Logged</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Average MTTR</span>
          <div className="text-3xl font-bold text-purple-600 mt-2">
            {loading ? "—" : `${metrics?.kpis?.avgMttrHours ?? 0} hrs`}
          </div>
          <span className="text-xs text-slate-400 mt-1 inline-block">Mean Time to Resolve</span>
        </div>
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Department Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
              Workload by Business Department
            </h3>
            <span className="text-xs font-mono text-slate-400">Distribution</span>
          </div>

          <div className="space-y-3 pt-2">
            {loading ? (
              <p className="text-xs text-slate-400">Loading department telemetry...</p>
            ) : metrics?.departmentDistribution?.length > 0 ? (
              metrics.departmentDistribution.map((d: any) => (
                <div key={d.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-700 dark:text-slate-300">{d.name}</span>
                    <span className="font-mono text-slate-500">{d.count} tickets</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full"
                      style={{ width: `${Math.min(100, (d.count / (metrics?.kpis?.totalTickets || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">No department ticket data yet.</p>
            )}
          </div>
        </div>

        {/* Priority SLA Matrix */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
              Corporate SLA Response Matrix
            </h3>
            <span className="text-xs font-mono text-emerald-600 font-semibold">Active</span>
          </div>

          <div className="space-y-3 pt-1 text-xs">
            <div className="p-3 rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 flex items-center justify-between">
              <div>
                <span className="font-bold text-red-700 dark:text-red-400">P1 - Critical Outage</span>
                <p className="text-[11px] text-slate-500 mt-0.5">ERP outage, server failure, major security breach</p>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-red-700 dark:text-red-400">15m Response</span>
                <p className="text-[11px] text-slate-500">2h Resolution SLA</p>
              </div>
            </div>

            <div className="p-3 rounded-lg border border-orange-200 dark:border-orange-900/50 bg-orange-50/50 dark:bg-orange-950/20 flex items-center justify-between">
              <div>
                <span className="font-bold text-orange-700 dark:text-orange-400">P2 - High Severity</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Department VPN issues, executive meeting AV failure</p>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-orange-700 dark:text-orange-400">30m Response</span>
                <p className="text-[11px] text-slate-500">4h Resolution SLA</p>
              </div>
            </div>

            <div className="p-3 rounded-lg border border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/20 flex items-center justify-between">
              <div>
                <span className="font-bold text-blue-700 dark:text-blue-400">P3 - Medium (Standard)</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Software installation, printer sync, standard access</p>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-blue-700 dark:text-blue-400">2h Response</span>
                <p className="text-[11px] text-slate-500">8h Resolution SLA</p>
              </div>
            </div>

            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-700 dark:text-slate-300">P4 - Low / Inquiries</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Information request, peripheral quote, generic inquiry</p>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-slate-700 dark:text-slate-300">8h Response</span>
                <p className="text-[11px] text-slate-500">24h Resolution SLA</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
