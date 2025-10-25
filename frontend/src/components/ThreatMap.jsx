import React, { useEffect, useMemo, useState } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from 'react-simple-maps';
import {
  formatRelativeTime,
  mergeThreats,
  severityColor,
} from '../utils/threatUtils';

const geoUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';
export default function ThreatMap({
  threats = [],
  fallbackData = [],
  status = 'idle',
  transport = 'mock',
  error = null,
  simulate = false,
  className = '',
  mapHeightClass = 'h-72',
}) {
  const [internalThreats, setInternalThreats] = useState(() =>
    mergeThreats(fallbackData, threats),
  );
  const [tooltip, setTooltip] = useState(null);

  const mergedThreats = useMemo(
    () => mergeThreats(internalThreats),
    [internalThreats],
  );

  useEffect(() => {
    if (threats.length) {
      setInternalThreats((prev) => mergeThreats(prev, threats));
    }
  }, [threats]);

  useEffect(() => {
    if (fallbackData.length) {
      setInternalThreats((prev) => mergeThreats(fallbackData, prev));
    }
  }, [fallbackData]);

  useEffect(() => {
    const shouldSimulate = simulate;
    if (!shouldSimulate) return undefined;

    const intervalId = setInterval(() => {
      setInternalThreats((prev) => {
        const base = prev.length ? prev : fallbackData;
        if (!base.length) return prev;

        const sample = base[Math.floor(Math.random() * base.length)];
        const jitter = (Math.random() - 0.5) * 4;
        const jitterLat = (sample.coordinates?.[1] ?? 0) + (Math.random() - 0.5) * 2;
        const jitterLon = (sample.coordinates?.[0] ?? 0) + jitter;

        const simulatedThreat = {
          ...sample,
          id: `${sample.id}-sim-${Date.now()}`,
          coordinates: [Number(jitterLon.toFixed(3)), Number(jitterLat.toFixed(3))],
          count: Math.max(1, Math.round(sample.count * (0.4 + Math.random()))),
          timestamp: new Date().toISOString(),
          severity: ['low', 'medium', 'high'][
            Math.floor(Math.random() * 3)
          ],
        };

        return mergeThreats(prev, [simulatedThreat]);
      });
    }, 12000);

    return () => clearInterval(intervalId);
  }, [simulate, fallbackData]);

  const handleMarkerEnter = (event, threat) => {
    const { clientX, clientY } = event;
    setTooltip({ threat, x: clientX, y: clientY });
  };

  const handleMarkerLeave = () => setTooltip(null);

  return (
    <div
      className={`bg-[var(--card)] rounded-lg p-4 map-bg relative overflow-hidden ${className}`.trim()}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">Threat map</h3>
        <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-[var(--muted-2)]">
          <span className="px-2 py-1 rounded-full bg-white/5 text-white/90">
            {transport}
          </span>
          <span className="text-[var(--muted-3)]">{status}</span>
        </div>
      </div>

      {error && (
        <div className="mb-3 text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-md px-3 py-2">
          {error}
        </div>
      )}

  <div className={`relative ${mapHeightClass}`}>
        <ComposableMap
          projectionConfig={{ scale: 150 }}
          className="w-full h-full"
          style={{ background: 'transparent' }}
        >
          <ZoomableGroup>
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    stroke="#1f2937"
                    strokeWidth={0.35}
                    style={{
                      default: {
                        fill: 'rgba(15, 23, 36, 0.85)',
                        outline: 'none',
                      },
                      hover: {
                        fill: 'rgba(30, 40, 56, 0.9)',
                        outline: 'none',
                      },
                      pressed: {
                        fill: 'rgba(30, 40, 56, 0.9)',
                        outline: 'none',
                      },
                    }}
                  />
                ))
              }
            </Geographies>

            {mergedThreats.map((threat) => {
              const color = severityColor[threat.severity] || severityColor.medium;
              return (
                <Marker key={threat.id} coordinates={threat.coordinates}>
                  <g
                    role="button"
                    tabIndex={0}
                    onMouseEnter={(event) => handleMarkerEnter(event, threat)}
                    onMouseLeave={handleMarkerLeave}
                    onFocus={(event) => handleMarkerEnter(event, threat)}
                    onBlur={handleMarkerLeave}
                    className="cursor-pointer"
                  >
                    <circle r={4} fill={color} stroke="#111827" strokeWidth={1.5} />
                    <circle
                      r={8}
                      fill={color}
                      opacity={0.25}
                      className="transition-opacity"
                    />
                  </g>
                </Marker>
              );
            })}
          </ZoomableGroup>
        </ComposableMap>
        {mergedThreats.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-[var(--muted-3)]">
            No live threats. Waiting for telemetry...
          </div>
        )}
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm text-white font-semibold">Active events</h4>
          <div className="text-xs text-[var(--muted-2)]">
            {mergedThreats.length} locations
          </div>
        </div>
        <div className="h-40 overflow-auto scrollbar-thin divide-y divide-white/5">
          {mergedThreats.length === 0 ? (
            <div className="py-6 text-center text-xs text-[var(--muted-3)]">
              No threats available. Showing backup data.
            </div>
          ) : (
            mergedThreats.map((threat) => (
              <div key={threat.id} className="py-3 flex items-center gap-4">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: severityColor[threat.severity] || severityColor.medium }}
                ></div>
                <div className="flex-1">
                  <div className="text-sm text-white font-medium">
                    {threat.location || 'Unknown location'}
                  </div>
                  <div className="text-xs text-[var(--muted-2)]">
                    {threat.category || 'Unclassified'} · {threat.source || 'Unknown source'}
                  </div>
                </div>
                <div className="text-xs text-[var(--muted-2)]">
                  {formatRelativeTime(threat.timestamp)}
                </div>
                <div className="text-sm font-semibold text-white min-w-[3rem] text-right">
                  {threat.count ?? '—'}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {tooltip && (
        <div
          className="pointer-events-none fixed z-50 px-3 py-2 rounded-md bg-[var(--bg-sidebar)]/95 border border-white/10 shadow-lg text-xs text-white transform -translate-x-1/2 -translate-y-full"
          style={{ left: tooltip.x, top: tooltip.y - 10 }}
        >
          <div className="text-sm font-semibold mb-1">
            {tooltip.threat.location || 'Unknown location'}
          </div>
          <div className="text-[var(--muted-2)]">
            {tooltip.threat.category || 'Unclassified'} ·{' '}
            {tooltip.threat.source || 'Unknown source'}
          </div>
          {tooltip.threat.description && (
            <div className="mt-1 text-[var(--muted-3)] max-w-xs">
              {tooltip.threat.description}
            </div>
          )}
          <div className="mt-1">
            <span
              className="inline-flex items-center gap-2 text-xs font-medium"
              style={{ color: severityColor[tooltip.threat.severity] || severityColor.medium }}
            >
              <span className="inline-block w-2 h-2 rounded-full bg-current"></span>
              {tooltip.threat.severity?.toUpperCase()}
            </span>
          </div>
          <div className="mt-1 text-[var(--muted-2)]">
            {formatRelativeTime(tooltip.threat.timestamp)}
          </div>
        </div>
      )}
    </div>
  );
}
