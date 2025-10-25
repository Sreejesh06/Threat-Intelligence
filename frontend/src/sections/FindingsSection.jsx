import React, { useMemo } from "react";
import useApiResource from "../hooks/useApiResource";
import { formatRelativeTime } from "../utils/threatUtils";

const fallbackFindings = [
  {
    id: "FND-8421",
    title: "Outdated OpenSSL library",
    asset: "api-gateway-01",
    severity: "High",
    status: "Open",
    detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    owner: "Security Ops",
    cvss: 8.1,
  },
  {
    id: "FND-8422",
    title: "Weak password policy",
    asset: "corp-ad-02",
    severity: "Medium",
    status: "In review",
    detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    owner: "IAM Team",
    cvss: 6.2,
  },
  {
    id: "FND-8423",
    title: "Unencrypted storage bucket",
    asset: "ml-training-data",
    severity: "Critical",
    status: "Open",
    detectedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    owner: "Cloud Sec",
    cvss: 9.4,
  },
];

const computeFallbackSummary = (rows) => {
  const severityTotals = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  const statusTotals = {};
  rows.forEach((row) => {
    severityTotals[row.severity] = (severityTotals[row.severity] || 0) + 1;
    statusTotals[row.status] = (statusTotals[row.status] || 0) + 1;
  });
  return {
    total: rows.length,
    severityTotals,
    statusTotals,
  };
};

const fallbackPayload = {
  findings: fallbackFindings,
  summary: computeFallbackSummary(fallbackFindings),
};

const severityPill = {
  Critical: "bg-red-500/20 text-red-300",
  High: "bg-orange-500/20 text-orange-300",
  Medium: "bg-yellow-500/20 text-yellow-200",
  Low: "bg-green-500/20 text-green-200",
};

export default function FindingsSection() {
  const { data, loading, error, refresh, lastFetched } = useApiResource({
    endpoint: "/findings",
    fallback: fallbackPayload,
  });

  const findings = data?.findings?.length ? data.findings : fallbackPayload.findings;
  const summary = data?.summary || fallbackPayload.summary;

  const severityBadges = useMemo(() => {
    return Object.entries(summary.severityTotals || {}).map(([key, value]) => ({
      label: key,
      count: value,
    }));
  }, [summary]);

  return (
    <section className="space-y-6">
      <header className="flex items-center justify-between bg-[var(--card)] rounded-xl px-6 py-4 shadow">
        <div>
          <h2 className="text-xl font-semibold text-white">Findings backlog</h2>
          <p className="text-sm text-[var(--muted-2)]">
            Prioritized list of open security findings sourced from connected scanners.
          </p>
          <div className="flex gap-3 mt-3 text-xs text-[var(--muted-2)]">
            {severityBadges.map((badge) => (
              <span key={badge.label} className="px-2 py-1 rounded-md bg-white/5 text-white/80">
                {badge.label}: {badge.count}
              </span>
            ))}
            <span className="px-2 py-1 rounded-md bg-white/5 text-white/80">
              Total: {summary.total}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm text-[var(--muted-2)]">
          {lastFetched && (
            <span>Updated {formatRelativeTime(lastFetched)}</span>
          )}
          <button
            type="button"
            onClick={refresh}
            className="px-3 py-1 rounded-md bg-white/10 text-white/80 hover:bg-white/15"
          >
            Refresh
          </button>
          <button className="px-3 py-1 rounded-md bg-[var(--accent-orange)] text-white font-semibold hover:brightness-105">
            Export CSV
          </button>
        </div>
      </header>

      {error && (
        <div className="px-6 py-3 rounded-md bg-red-500/10 border border-red-500/30 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="bg-[var(--card)] rounded-xl shadow overflow-hidden">
        <div className="grid grid-cols-6 gap-4 px-6 py-3 text-xs uppercase tracking-wider text-[var(--muted-2)]">
          <span>ID</span>
          <span>Finding</span>
          <span>Asset</span>
          <span>Severity</span>
          <span>Status</span>
          <span>Owner</span>
        </div>
        <div className="divide-y divide-white/5">
          {findings.map((finding) => (
            <div key={finding.id} className="grid grid-cols-6 gap-4 px-6 py-4 items-center text-sm">
              <span className="font-mono text-white/80">{finding.id}</span>
              <span className="text-white font-medium">{finding.title}</span>
              <span className="text-[var(--muted-2)]">{finding.asset}</span>
              <span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  severityPill[finding.severity] || severityPill.Low
                }`}>{finding.severity}</span>
              </span>
              <span className="text-[var(--muted-2)]">
                {finding.status}
                <span className="block text-xs text-[var(--muted-3)]">
                  {formatRelativeTime(finding.detectedAt)}
                </span>
              </span>
              <span className="text-[var(--muted-2)]">
                {finding.owner}
                {finding.cvss && (
                  <span className="block text-xs text-[var(--muted-3)]">CVSS {finding.cvss}</span>
                )}
              </span>
            </div>
          ))}
        </div>
        {loading && (
          <div className="px-6 py-4 text-xs text-[var(--muted-3)]">Loading...</div>
        )}
      </div>
    </section>
  );
}
