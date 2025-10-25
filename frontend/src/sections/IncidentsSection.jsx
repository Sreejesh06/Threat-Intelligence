import React from "react";
import useApiResource from "../hooks/useApiResource";
import { formatRelativeTime } from "../utils/threatUtils";

const fallbackIncidents = [
  {
    id: "INC-2305",
    title: "Ransomware behavior detected",
    phase: "Containment",
    owner: "Blue Team",
    updatedAt: new Date().toISOString(),
    impact: "Finance network",
    priority: "Critical",
  },
  {
    id: "INC-2299",
    title: "Suspicious privilege escalation",
    phase: "Analysis",
    owner: "Threat Intel",
    updatedAt: new Date(Date.now() - 1000 * 60 * 28).toISOString(),
    impact: "Core IAM",
    priority: "High",
  },
];

const fallbackTimeline = [
  {
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    action: "IOC sweep completed",
    actor: "Automations",
    details: "No further hosts beaconing to matched C2 endpoints.",
  },
  {
    timestamp: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    action: "Containment approved",
    actor: "Ops lead",
    details: "Segmented finance VLAN and revoked temporary admin tokens.",
  },
];

const fallbackPayload = {
  summary: { open: fallbackIncidents.length, critical: 1, medianResponseMinutes: 42 },
  incidents: fallbackIncidents,
  timeline: fallbackTimeline,
};

const priorityColor = {
  Critical: "bg-red-500/20 text-red-300",
  High: "bg-orange-500/10 text-orange-200",
  Medium: "bg-yellow-500/10 text-yellow-200",
};

export default function IncidentsSection() {
  const { data, loading, error, refresh, lastFetched } = useApiResource({
    endpoint: "/incidents",
    fallback: fallbackPayload,
    autoRefreshMs: 45000,
  });

  const incidents = data?.incidents?.length ? data.incidents : fallbackIncidents;
  const timeline = data?.timeline?.length ? data.timeline : fallbackTimeline;

  return (
    <section className="grid grid-cols-12 gap-6">
      <div className="col-span-7 bg-[var(--card)] rounded-xl shadow">
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <div>
            <h2 className="text-xl font-semibold text-white">Active incidents</h2>
            <p className="text-sm text-[var(--muted-2)]">
              Live casebook synchronized from your incident response tooling.
            </p>
            {lastFetched && (
              <p className="text-xs text-[var(--muted-3)]">
                Updated {formatRelativeTime(lastFetched)}
              </p>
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
            <button className="px-3 py-1 rounded-md bg-[var(--accent-orange)] text-white font-semibold hover:brightness-105">
              New incident
            </button>
          </div>
        </header>
        <div className="divide-y divide-white/5">
          {incidents.map((incident) => (
            <article key={incident.id} className="px-6 py-4 flex items-start gap-4">
              <div className="w-16 text-xs text-[var(--muted-3)] font-mono pt-1">{incident.id}</div>
              <div className="flex-1 space-y-1">
                <h3 className="text-white font-semibold">{incident.title}</h3>
                <p className="text-xs text-[var(--muted-2)] flex flex-wrap gap-3">
                  <span>Phase: {incident.phase}</span>
                  <span>Owner: {incident.owner}</span>
                  <span>Updated: {formatRelativeTime(incident.updatedAt)}</span>
                </p>
                <p className="text-xs text-[var(--muted-3)]">Impact scope: {incident.impact}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                priorityColor[incident.priority] || priorityColor.Medium
              }`}
              >
                {incident.priority}
              </span>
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

      <div className="col-span-5 bg-[var(--card)] rounded-xl shadow flex flex-col">
        <header className="px-6 py-4 border-b border-white/5">
          <h2 className="text-xl font-semibold text-white">Response timeline</h2>
          <p className="text-sm text-[var(--muted-2)]">
            Recent automation and analyst actions for the top priority case.
          </p>
        </header>
        <div className="flex-1 overflow-auto px-6 py-4 space-y-5">
          {timeline.map((event, idx) => (
            <div key={idx} className="flex gap-4">
              <div className="text-xs text-[var(--muted-3)] font-mono pt-1">
                {formatRelativeTime(event.timestamp)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent-orange)]"></span>
                  <h3 className="text-sm text-white font-semibold">{event.action}</h3>
                </div>
                <p className="text-xs text-[var(--muted-2)]">By {event.actor}</p>
                <p className="text-xs text-[var(--muted-3)] mt-1">{event.details}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
