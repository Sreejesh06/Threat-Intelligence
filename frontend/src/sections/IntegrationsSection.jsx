import React from "react";
import useApiResource from "../hooks/useApiResource";
import { formatRelativeTime } from "../utils/threatUtils";

const fallbackIntegrations = [
	{
		name: "CrowdStrike Falcon",
		type: "Endpoint detection",
		status: "Connected",
		eventsPerHour: 1800,
		lastSync: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
	},
];

const fallbackMarketplace = [
	{
		name: "ServiceNow",
		description: "Sync incidents bi-directionally with ITSM workflows.",
	},
];

const statusBadge = {
	Connected: "bg-green-500/20 text-green-200",
	Warning: "bg-yellow-500/20 text-yellow-200",
	Disconnected: "bg-red-500/20 text-red-300",
};

export default function IntegrationsSection() {
	const { data, loading, error, refresh, lastFetched } = useApiResource({
		endpoint: "/integrations",
		fallback: {
			integrations: fallbackIntegrations,
			marketplace: fallbackMarketplace,
			summary: { connected: 1, warning: 0, total: 1 },
		},
		autoRefreshMs: 60000,
	});

	const integrations = data?.integrations?.length ? data.integrations : fallbackIntegrations;
	const marketplace = data?.marketplace?.length ? data.marketplace : fallbackMarketplace;
	const summary = data?.summary || {
		connected: integrations.length,
		warning: 0,
		total: integrations.length,
	};

	return (
		<section className="grid grid-cols-12 gap-6">
			<div className="col-span-7 bg-[var(--card)] rounded-xl shadow">
				<header className="flex items-center justify-between px-6 py-4 border-b border-white/5">
					<div>
						<h2 className="text-xl font-semibold text-white">Active integrations</h2>
						<p className="text-sm text-[var(--muted-2)]">
							Connectivity status for telemetry, identity, and collaboration sources.
						</p>
						<p className="text-xs text-[var(--muted-3)] mt-1">
							Connected: {summary.connected} • Warning: {summary.warning} • Total: {summary.total}
						</p>
						{lastFetched && (
							<p className="text-xs text-[var(--muted-3)]">Updated {formatRelativeTime(lastFetched)}</p>
						)}
					</div>
					<button
						type="button"
						onClick={refresh}
						className="px-3 py-1 rounded-md bg-white/10 text-white/80 hover:bg-white/15"
					>
						Refresh
					</button>
				</header>
				<div className="divide-y divide-white/5">
					{integrations.map((integration) => (
						<article key={integration.name} className="px-6 py-4 flex items-center gap-6">
							<div className="flex-1">
								<h3 className="text-sm font-semibold text-white">{integration.name}</h3>
								<p className="text-xs text-[var(--muted-2)]">{integration.type}</p>
							</div>
							<div className="text-xs text-[var(--muted-3)]">
								<p>Events/hour</p>
								<p className="text-white/80 font-medium">{integration.eventsPerHour}</p>
							</div>
							<div className="text-xs text-[var(--muted-3)] text-right">
								<p>Last sync</p>
								<p className="text-white/80 font-medium">{formatRelativeTime(integration.lastSync)}</p>
								<span
									className={`inline-flex px-3 py-1 rounded-full mt-2 font-semibold ${
										statusBadge[integration.status] || statusBadge.Connected
									}`}
								>
									{integration.status}
								</span>
							</div>
						</article>
					))}
					{loading && (
						<div className="px-6 py-4 text-xs text-[var(--muted-3)]">Loading integrations...</div>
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
					<h2 className="text-xl font-semibold text-white">Marketplace picks</h2>
					<p className="text-sm text-[var(--muted-2)]">
						Discover additional integrations to enhance detection and response.
					</p>
				</header>
				<div className="flex-1 overflow-auto px-6 py-4 space-y-4">
					{marketplace.map((item) => (
						<article key={item.name} className="p-4 bg-white/5 rounded-lg flex flex-col gap-2">
							<h3 className="text-sm text-white font-semibold">{item.name}</h3>
							<p className="text-xs text-[var(--muted-2)]">{item.description}</p>
							<button className="self-start px-3 py-1 rounded-md bg-[var(--accent-orange)] text-white text-xs font-semibold hover:brightness-105">
								Connect
							</button>
						</article>
					))}
					{loading && (
						<div className="px-3 py-2 text-xs text-[var(--muted-3)]">Loading marketplace...</div>
					)}
				</div>
			</div>
		</section>
	);
}
