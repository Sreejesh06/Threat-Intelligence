import React from "react";
import useApiResource from "../hooks/useApiResource";
import { formatRelativeTime } from "../utils/threatUtils";

const fallbackFrameworks = [
  {
    id: "CIS",
    name: "CIS Benchmarks",
    coverage: 0.72,
    passingControls: 181,
    totalControls: 250,
    owner: "Platform Security",
    nextScan: new Date(Date.now() + 1000 * 60 * 60 * 18).toISOString(),
  },
  {
    id: "SOC2",
    name: "SOC 2",
    coverage: 0.58,
    passingControls: 116,
    totalControls: 200,
    owner: "GRC Team",
    nextScan: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(),
  },
];

const fallbackReports = [
  {
    title: "Quarterly attestation",
    status: "Delivered",
    deliveredAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    owner: "GRC Team",
  },
];

const fallbackPayload = {
  frameworks: fallbackFrameworks,
  reports: fallbackReports,
  summary: { frameworks: fallbackFrameworks.length, averageCoverage: 0.65, reports: fallbackReports.length },
};

const coverageColor = (coverage) => {
  if (coverage >= 0.8) return "bg-green-500/20 text-green-200";
  if (coverage >= 0.6) return "bg-yellow-500/20 text-yellow-200";
  return "bg-orange-500/20 text-orange-300";
};

const formatFutureOrPast = (value) => {
  if (!value) return "Unknown";
  const date = new Date(value);
  const diff = date.getTime() - Date.now();
  if (Math.abs(diff) < 60 * 1000) return "Within 1m";
  if (diff < 0) {
    return `${formatRelativeTime(value)} (ran)`;
  }
  const minutes = Math.ceil(diff / 60000);
  if (minutes < 60) return `In ${minutes}m`;
  const hours = Math.ceil(minutes / 60);
  if (hours < 24) return `In ${hours}h`;
  const days = Math.ceil(hours / 24);
  return `In ${days}d`;
};

export default function ComplianceSection() {
  const { data, loading, error, refresh, lastFetched } = useApiResource({
    endpoint: "/compliance",
    fallback: fallbackPayload,
    autoRefreshMs: 60000,
  });

  const frameworks = data?.frameworks?.length ? data.frameworks : fallbackFrameworks;
  const reports = data?.reports?.length ? data.reports : fallbackReports;
  const summary = data?.summary || { frameworks: frameworks.length, averageCoverage: 0.7, reports: reports.length };

  return (
    <section className="grid grid-cols-12 gap-6">
      <div className="col-span-8 bg-[var(--card)] rounded-xl shadow">
        <header className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Control coverage</h2>
            <p className="text-sm text-[var(--muted-2)]">
              Track adherence across connected security and compliance frameworks.
            </p>
            <p className="text-xs text-[var(--muted-3)] mt-1">
              Frameworks: {summary.frameworks} • Average coverage: {Math.round((summary.averageCoverage || 0) * 100)}%
            </p>
            {lastFetched && (
              <p className="text-xs text-[var(--muted-3)]">Updated {formatRelativeTime(lastFetched)}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={refresh}
              className="px-3 py-1 rounded-md bg-white/10 text-white/80 hover:bg-white/15"
            >
              Refresh
            </button>
            <button className="px-3 py-1 rounded-md bg-white/10 text-white/80 hover:bg-white/15">
              Manage frameworks
            </button>
          </div>
        </header>
        <div className="divide-y divide-white/5">
          {frameworks.map((framework) => (
            <article key={framework.id} className="px-6 py-5 flex items-center gap-6">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white">{framework.name}</h3>
                <p className="text-xs text-[var(--muted-2)] mt-1">Owned by {framework.owner}</p>
                <div className="h-2 rounded-full bg-white/5 mt-3 overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-orange)] transition-all"
                    style={{ width: `${Math.round((framework.coverage || 0) * 100)}%` }}
                  ></div>
                </div>
              </div>
              <div className="w-36 text-center">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${coverageColor(framework.coverage || 0)}`}>
                  {Math.round((framework.coverage || 0) * 100)}% coverage
                </span>
                <p className="text-xs text-[var(--muted-3)] mt-2">
                  {framework.passingControls} / {framework.totalControls} controls
                </p>
              </div>
              <div className="text-xs text-[var(--muted-2)] text-right">
                <p className="font-medium text-white/80">Next scan</p>
                <p>{formatFutureOrPast(framework.nextScan)}</p>
              </div>
            </article>
          ))}
          {loading && (
            <div className="px-6 py-4 text-xs text-[var(--muted-3)]">Loading...</div>
          )}
        </div>
        {error && (
          <div className="m-4 px-4 py-3 rounded-md bg-red-500/10 border border-red-500/30 text-xs text-red-300">
            {error}
          </div>
        )}
      </div>

      <div className="col-span-4 bg-[var(--card)] rounded-xl shadow flex flex-col">
        <header className="px-6 py-4 border-b border-white/5">
          <h2 className="text-xl font-semibold text-white">Recent reports</h2>
          <p className="text-sm text-[var(--muted-2)]">
            Exported evidence packs and attestations ready for auditors.
          </p>
        </header>
        <div className="flex-1 overflow-auto px-6 py-5 space-y-4">
          {reports.map((report, idx) => (
            <article key={idx} className="p-4 rounded-lg bg-white/5">
              <h3 className="text-sm text-white font-semibold">{report.title}</h3>
              <p className="text-xs text-[var(--muted-2)] mt-1">Owned by {report.owner}</p>
              <p className="text-xs text-[var(--muted-3)] mt-2">Status: {report.status}</p>
              <p className="text-xs text-[var(--muted-3)]">Delivered {formatRelativeTime(report.deliveredAt)}</p>
            </article>
          ))}
          {loading && (
            <div className="px-3 py-2 text-xs text-[var(--muted-3)]">Loading reports...</div>
          )}
        </div>
      </div>
    </section>
  );
}
