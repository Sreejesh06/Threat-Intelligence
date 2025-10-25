import { useCallback, useEffect, useMemo, useState } from "react";

const DEFAULT_BASE_URL = "http://localhost:5002/api";

const getBaseUrl = () => {
  const fromEnv = import.meta.env.VITE_PLATFORM_API_URL;
  if (fromEnv) {
    return fromEnv.replace(/\/?$/, "");
  }
  return DEFAULT_BASE_URL;
};

const parseError = (error) => {
  if (!error) return "Unknown error";
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  if (typeof error === "object" && "message" in error) return String(error.message);
  return "Unknown error";
};

export default function useApiResource({
  endpoint,
  fallback,
  transform,
  autoRefreshMs,
} = {}) {
  const baseUrl = useMemo(() => getBaseUrl(), []);
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetched, setLastFetched] = useState(null);

  const fetchData = useCallback(async () => {
    if (!endpoint) return;
    setLoading(true);
    try {
      const response = await fetch(`${baseUrl}${endpoint}`);
      if (!response.ok) {
        throw new Error(`Request failed with ${response.status}`);
      }
      const payload = await response.json();
      const nextData = transform ? transform(payload) : payload;
      setData(nextData);
      setError(null);
      setLastFetched(Date.now());
    } catch (err) {
      setError(parseError(err));
      if (fallback) {
        setData((prev) => (prev == null ? fallback : prev));
      }
    } finally {
      setLoading(false);
    }
  }, [endpoint, baseUrl, transform, fallback]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!autoRefreshMs || autoRefreshMs <= 0) return undefined;
    const id = setInterval(fetchData, autoRefreshMs);
    return () => clearInterval(id);
  }, [autoRefreshMs, fetchData]);

  return {
    data,
    loading,
    error,
    refresh: fetchData,
    lastFetched,
  };
}
