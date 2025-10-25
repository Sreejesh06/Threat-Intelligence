import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import mockThreats from "../utils/threatMockData";
import { computeThreatMetrics, mergeThreats, normalizeThreat } from "../utils/threatUtils";

const determineTransport = (wsUrl, restUrl) => {
  if (wsUrl) return "websocket";
  if (restUrl) return "rest";
  return "mock";
};

const toArray = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  return [payload];
};

const errorMessage = (value) => {
  if (!value) return "Unknown error";
  if (value instanceof Error) return value.message;
  if (typeof value === "string") return value;
  if (typeof value === "object" && "message" in value) {
    return String(value.message);
  }
  return "Unknown error";
};

const didThreatsChange = (previous, next) => {
  if (previous === next) return false;
  if (!previous || !next) return true;
  if (previous.length !== next.length) return true;

  for (let idx = 0; idx < next.length; idx += 1) {
    const a = previous[idx];
    const b = next[idx];
    if (!a || !b) return true;
    if (a.id !== b.id) return true;
    if (a.timestamp !== b.timestamp) return true;
    if (a.count !== b.count) return true;
    if (a.severity !== b.severity) return true;
  }

  return false;
};

export default function useThreatFeed({
  wsUrl,
  restUrl,
  pollInterval = 15000,
  fallbackData = mockThreats,
} = {}) {
  const [transport, setTransport] = useState(() => determineTransport(wsUrl, restUrl));
  const [status, setStatus] = useState(() =>
    transport === "websocket" ? "connecting" : transport === "rest" ? "polling" : "mock",
  );
  const [error, setError] = useState(null);
  const [threats, setThreats] = useState(() => mergeThreats(fallbackData));
  const [lastUpdate, setLastUpdate] = useState(() => Date.now());

  const prevMetricsRef = useRef(null);

  useEffect(() => {
    const nextTransport = determineTransport(wsUrl, restUrl);
    setTransport(nextTransport);
    if (nextTransport === "mock") {
      setStatus("mock");
      setThreats(mergeThreats(fallbackData));
    }
  }, [wsUrl, restUrl, fallbackData]);

  const applyThreats = useCallback((items) => {
    if (!items || !items.length) return;
    setThreats((prev) => {
      const next = mergeThreats(prev, items);
      if (didThreatsChange(prev, next)) {
        setLastUpdate(Date.now());
        return next;
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    if (transport !== "websocket" || !wsUrl) return undefined;

    let socket;
    let cancelled = false;

    const fallback = (reason) => {
      if (cancelled) return;
      setError(reason ? errorMessage(reason) : null);
      if (restUrl) {
        setTransport("rest");
      } else {
        setStatus("mock");
        setTransport("mock");
      }
    };

    try {
      socket = new WebSocket(wsUrl);
    } catch (err) {
      fallback(err);
      return undefined;
    }

    setStatus("connecting");

    socket.onopen = () => {
      if (cancelled) return;
      setStatus("connected");
      setError(null);
    };

    socket.onmessage = (event) => {
      if (cancelled) return;
      try {
        const payload = JSON.parse(event.data);
        const items = toArray(payload).map(normalizeThreat).filter(Boolean);
        if (items.length) {
          applyThreats(items);
        }
      } catch (err) {
        console.error("Failed to parse threat payload", err);
      }
    };

    socket.onerror = (event) => {
      console.error("Threat WebSocket error", event);
      fallback("WebSocket error");
    };

    socket.onclose = () => {
      fallback("WebSocket closed");
    };

    return () => {
      cancelled = true;
      socket?.close();
    };
  }, [transport, wsUrl, restUrl, applyThreats]);

  useEffect(() => {
    if (transport !== "rest" || !restUrl) return undefined;

    let cancelled = false;
    let timeoutId;

    const poll = async () => {
      if (cancelled) return;
      setStatus((prev) => (prev === "error" ? "polling" : "polling"));
      try {
        const response = await axios.get(restUrl);
        const items = toArray(response.data).map(normalizeThreat).filter(Boolean);
        if (items.length) {
          applyThreats(items);
          setError(null);
        }
        setStatus("polling");
      } catch (err) {
        console.error("Threat REST poll failed", err);
        setError(errorMessage(err));
        setStatus("error");
      } finally {
        if (!cancelled) {
          timeoutId = setTimeout(poll, pollInterval);
        }
      }
    };

    poll();

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [transport, restUrl, pollInterval, applyThreats]);

  useEffect(() => {
    if (transport === "mock") {
      setStatus("mock");
      setError(null);
      const fallbackMerged = mergeThreats(fallbackData);
      setThreats((prev) => (didThreatsChange(prev, fallbackMerged) ? fallbackMerged : prev));
      if (fallbackMerged.length) {
        setLastUpdate(Date.now());
      }
    }
  }, [transport, fallbackData]);

  const metricsSummary = useMemo(() => computeThreatMetrics(threats), [threats]);

  const metrics = useMemo(() => {
    const prev = prevMetricsRef.current ?? metricsSummary;

    const deltaTotal = metricsSummary.totalEvents - prev.totalEvents;
    const deltaHigh = metricsSummary.severityTotals.high - prev.severityTotals.high;
    const deltaMedium = metricsSummary.severityTotals.medium - prev.severityTotals.medium;
    const deltaLow = metricsSummary.severityTotals.low - prev.severityTotals.low;

    const formatDelta = (value) => {
      if (!value) return "No change";
      return `${value > 0 ? "+" : ""}${value} new`;
    };

    return [
      {
        id: "active",
        title: "Active threats",
        value: Math.max(metricsSummary.totalEvents, metricsSummary.threatCount),
        delta: formatDelta(deltaTotal),
        color: deltaTotal > 0 ? "orange" : "green",
        progress:
          metricsSummary.totalEvents > 0
            ? Math.min(1, metricsSummary.recentCount / metricsSummary.totalEvents)
            : 0,
      },
      {
        id: "high",
        title: "High severity",
        value: metricsSummary.severityTotals.high,
        delta: formatDelta(deltaHigh),
        color: "orange",
        progress:
          metricsSummary.totalEvents > 0
            ? metricsSummary.severityTotals.high / metricsSummary.totalEvents
            : 0,
      },
      {
        id: "medium",
        title: "Medium severity",
        value: metricsSummary.severityTotals.medium,
        delta: formatDelta(deltaMedium),
        color: "orange",
        progress:
          metricsSummary.totalEvents > 0
            ? metricsSummary.severityTotals.medium / metricsSummary.totalEvents
            : 0,
      },
      {
        id: "low",
        title: "Low severity",
        value: metricsSummary.severityTotals.low,
        delta: formatDelta(deltaLow),
        color: "green",
        progress:
          metricsSummary.totalEvents > 0
            ? metricsSummary.severityTotals.low / metricsSummary.totalEvents
            : 0,
      },
    ];
  }, [metricsSummary]);

  useEffect(() => {
    prevMetricsRef.current = metricsSummary;
  }, [metricsSummary]);

  const isSimulating = useMemo(() => {
    if (!threats.length) return true;
    if (transport === "mock") return true;
    if (status === "error" && threats.length === 0) return true;
    return false;
  }, [transport, status, threats.length]);

  return {
    threats,
    status,
    transport,
    error,
    lastUpdate,
    metrics,
    isSimulating,
  };
}
