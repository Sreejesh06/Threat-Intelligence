import React, { useEffect, useMemo, useState } from 'react';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function MetricCard({
  title,
  value,
  delta,
  color = 'orange',
  small,
  progress = 0.4,
}) {
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const end = Number(value) || 0;
    const duration = 800;
    let frameId;
    const startTs = performance.now();

    const step = (now) => {
      const progressRatio = Math.min(1, (now - startTs) / duration);
      setAnimated(Math.round(progressRatio * end));
      if (progressRatio < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  const accent = color === 'green' ? 'var(--accent-green)' : 'var(--accent-orange)';
  const barWidth = useMemo(() => `${Math.round(clamp(progress, 0, 1) * 100)}%`, [progress]);

  return (
    <div className="bg-[var(--card)] rounded-lg p-4 shadow-md w-full">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-[var(--muted-2)]">{title}</div>
          <div className="text-2xl font-bold text-white">
            {animated}
            {small ? small : ''}
          </div>
        </div>
        <div className="text-sm text-[var(--muted-2)] flex flex-col items-end">
          <div style={{ color: accent, fontWeight: 600 }}>{delta}</div>
          <div className="text-xs">vs baseline</div>
        </div>
      </div>
      <div className="h-2 mt-3 rounded-full bg-white/5 overflow-hidden">
        <div
          style={{ width: barWidth, background: accent }}
          className="h-full transition-all"
        ></div>
      </div>
    </div>
  );
}
