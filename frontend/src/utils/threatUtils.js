const MAX_THREATS = 200;
const DEFAULT_SEVERITY = "medium";

export const severityColor = {
  low: "var(--accent-green)",
  medium: "#f2b807",
  high: "var(--accent-orange)",
};

const pickSeverity = (value) => {
  if (!value) return DEFAULT_SEVERITY;
  const normalized = String(value).toLowerCase();
  if (normalized === "low" || normalized === "medium" || normalized === "high") {
    return normalized;
  }
  if (normalized.includes("crit")) return "high";
  if (normalized.includes("med")) return "medium";
  if (normalized.includes("low")) return "low";
  return DEFAULT_SEVERITY;
};

const coerceNumber = (value, fallback = 0) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const deriveCoordinates = (candidate) => {
  if (!candidate) return null;

  if (Array.isArray(candidate.coordinates) && candidate.coordinates.length >= 2) {
    const first = coerceNumber(candidate.coordinates[0], NaN);
    const second = coerceNumber(candidate.coordinates[1], NaN);
    if (Number.isFinite(first) && Number.isFinite(second)) {
      const looksLikeLatFirst = Math.abs(first) <= 90 && Math.abs(second) > 90;
      const lon = looksLikeLatFirst ? second : first;
      const lat = looksLikeLatFirst ? first : second;
      if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
        return [Number(lon.toFixed(4)), Number(lat.toFixed(4))];
      }
    }
  }

  const latFallback = coerceNumber(
    candidate.lat ?? candidate.latitude ?? candidate.latDeg ?? candidate.y,
    NaN,
  );
  const lonFallback = coerceNumber(
    candidate.lon ?? candidate.longitude ?? candidate.lng ?? candidate.long ?? candidate.x,
    NaN,
  );

  if (Number.isFinite(latFallback) && Number.isFinite(lonFallback)) {
    if (Math.abs(latFallback) <= 90 && Math.abs(lonFallback) <= 180) {
      return [Number(lonFallback.toFixed(4)), Number(latFallback.toFixed(4))];
    }
  }

  return null;
};

export const normalizeThreat = (value) => {
  if (!value) return null;
  if (value.__normalized) return value;

  const coordinates = deriveCoordinates(value);
  if (!coordinates) return null;

  const [lon, lat] = coordinates;

  const timestampSource =
    value.timestamp ||
    value.time ||
    value.detectedAt ||
    value.createdAt ||
    value.updatedAt ||
    value.observed_at ||
    value.observedAt;

  const timestamp = timestampSource
    ? new Date(timestampSource).toISOString()
    : new Date().toISOString();

  const count = Math.max(1, coerceNumber(value.count ?? value.total ?? value.quantity ?? 1, 1));
  const severity = pickSeverity(value.severity ?? value.level ?? value.threatLevel);

  const location =
    value.location ||
    value.city ||
    value.region ||
    value.site ||
    `${lat.toFixed(2)}, ${lon.toFixed(2)}`;

  const category =
    value.category ||
    value.type ||
    value.eventType ||
    value.classification ||
    "Unclassified";

  const source = value.source || value.sensor || value.origin || "Unknown source";

  const id =
    value.id ||
    value.uuid ||
    `${lon}:${lat}:${timestamp}`;

  const description =
    value.description ||
    value.summary ||
    value.details ||
    "";

  return {
    __normalized: true,
    id,
    coordinates: [lon, lat],
    location,
    severity,
    category,
    source,
    count,
    timestamp,
    description,
    raw: value.raw ?? value,
  };
};

export const mergeThreats = (...collections) => {
  const map = new Map();
  const candidates = collections.flat().filter(Boolean);

  for (const candidate of candidates) {
    const threat = normalizeThreat(candidate);
    if (!threat) continue;

    const existing = map.get(threat.id);
    if (!existing) {
      map.set(threat.id, threat);
      continue;
    }

    const existingTime = new Date(existing.timestamp).getTime();
    const nextTime = new Date(threat.timestamp).getTime();
    if (Number.isNaN(existingTime) || Number.isNaN(nextTime)) {
      map.set(threat.id, threat);
      continue;
    }

    if (nextTime >= existingTime) {
      map.set(threat.id, {
        ...existing,
        ...threat,
        raw: threat.raw ?? existing.raw,
      });
    }
  }

  const merged = Array.from(map.values()).sort((a, b) => {
    const aTime = new Date(a.timestamp).getTime();
    const bTime = new Date(b.timestamp).getTime();
    return Number.isFinite(bTime) && Number.isFinite(aTime) ? bTime - aTime : 0;
  });

  return merged.slice(0, MAX_THREATS);
};

export const formatRelativeTime = (input) => {
  if (!input) return "unknown";
  const date = input instanceof Date ? input : new Date(input);
  const diffMs = Date.now() - date.getTime();
  if (!Number.isFinite(diffMs)) return "unknown";
  if (diffMs < 0) return "just now";

  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ${minutes % 60}m ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h ago`;
};

export const computeThreatMetrics = (threats) => {
  const summary = {
    totalEvents: 0,
    threatCount: threats.length,
    severityTotals: { low: 0, medium: 0, high: 0 },
    recentCount: 0,
  };

  const now = Date.now();
  const oneHour = 60 * 60 * 1000;

  for (const threat of threats) {
    const normalized = normalizeThreat(threat);
    if (!normalized) continue;

    summary.totalEvents += normalized.count;
    summary.severityTotals[normalized.severity] += normalized.count;

    const timestampValue = new Date(normalized.timestamp).getTime();
    if (!Number.isNaN(timestampValue) && now - timestampValue <= oneHour) {
      summary.recentCount += normalized.count;
    }
  }

  return summary;
};
