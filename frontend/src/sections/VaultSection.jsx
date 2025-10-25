import React from "react";
import useApiResource from "../hooks/useApiResource";
import { formatRelativeTime } from "../utils/threatUtils";

const fallbackSecrets = [
  {
    id: "svc-edge-stream",
    description: "Edge telemetry pipeline token",
    rotationWindow: "12 days",
    lastRotated: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
    owner: "Platform",
    status: "Healthy",
  },
];

const fallbackActivity = [
  {
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    actor: "automation@vault",
    event: "Rotated secret ml-model-store",
  },
];

const statusBadge = {
  Healthy: "bg-green-500/20 text-green-200",
  Expiring: "bg-yellow-500/20 text-yellow-200",
  Revoked: "bg-red-500/20 text-red-300",
};

export default function VaultSection() {
  const { data, loading, error, refresh, lastFetched } = useApiResource({
    endpoint: "/vault",
    fallback: { secrets: fallbackSecrets, activity: fallbackActivity, summary: { total: fallbackSecrets.length, expiring: 0, healthy: 1 } },
    autoRefreshMs: 45000,
  });

  const secrets = data?.secrets?.length ? data.secrets : fallbackSecrets;
  const activity = data?.activity?.length ? data.activity : fallbackActivity;
  const summary = data?.summary || { total: secrets.length, expiring: 0, healthy: secrets.length };

  return (
    <section className="grid grid-cols-12 gap-6">
      <div className="col-span-7 bg-[var(--card)] rounded-xl shadow">
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <div>
            <h2 className="text-xl font-semibold text-white">Secret inventory</h2>
            <p className="text-sm text-[var(--muted-2)]">
              Managed credentials synced from the secure vault service.
            </p>
            <p className="text-xs text-[var(--muted-3)] mt-1">
              Total: {summary.total} • Healthy: {summary.healthy} • Expiring: {summary.expiring}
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
              Create secret
            </button>
          </div>
        </header>
        <div className="divide-y divide-white/5">
          {secrets.map((secret) => (
            <article key={secret.id} className="px-6 py-4 flex items-center gap-6">
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-white">{secret.id}</h3>
                <p className="text-xs text-[var(--muted-2)] mt-1">{secret.description}</p>
              </div>
              <div className="text-xs text-[var(--muted-3)]">
                <p>Rotation window</p>
                <p className="text-white/80 font-medium">{secret.rotationWindow}</p>
                <p>Last rotated {formatRelativeTime(secret.lastRotated)}</p>
              </div>
              <div className="text-xs text-[var(--muted-3)] text-right">
                <p>Owner</p>
                <p className="text-white/80 font-medium">{secret.owner}</p>
                <span className={`inline-flex px-3 py-1 rounded-full mt-2 font-semibold ${
                  statusBadge[secret.status] || statusBadge.Healthy
                }`}
                >
                  {secret.status}
                </span>
              </div>
            </article>
          ))}
          {loading && (
            <div className="px-6 py-4 text-xs text-[var(--muted-3)]">Loading secrets...</div>
          )}
        </div>
        {error && (
          <div className="m-4 px-4 py-3 rounded-md bg-red-500/10 border border-red-500/30 text-xs text-red-300">
            {error}
          </div>
        )}
      </div>

      <div className="col-span-5 bg-[var(--card)] rounded-xl shadow flex flex-col">
        <header className="px-6 py-4 border-b border-white/5">
          <h2 className="text-xl font-semibold text-white">Recent activity</h2>
          <p className="text-sm text-[var(--muted-2)]">
            Auditable events for secret creation, rotation, and access.
          </p>
        </header>
        <div className="flex-1 overflow-auto px-6 py-4 space-y-4">
          {activity.map((entry, idx) => (
            <article key={idx} className="p-4 bg-white/5 rounded-lg">
              <p className="text-xs text-[var(--muted-3)] font-mono">{formatRelativeTime(entry.timestamp)}</p>
              <h3 className="text-sm font-semibold text-white mt-1">{entry.event}</h3>
              <p className="text-xs text-[var(--muted-2)]">By {entry.actor}</p>
            </article>
          ))}
          {loading && (
            <div className="px-3 py-2 text-xs text-[var(--muted-3)]">Loading activity...</div>
          )}
        </div>
      </div>
    </section>
  );
}
