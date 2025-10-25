import React from "react";

const ResultCard = ({ prediction, probability }) => {
  const hasProbability = typeof probability === "number" && !Number.isNaN(probability);
  const probabilityText = hasProbability
    ? `${(probability * 100).toFixed(2)}%`
    : "Unavailable";
  const label = prediction === 0 ? "Normal" : "Attack";
  return (
    <div className="rounded-xl border border-blue-500/40 bg-blue-500/5 p-5 shadow-lg shadow-blue-500/10">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-blue-200">Prediction Result</h3>
      <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
        <div className="flex flex-col">
          <span className="text-[var(--muted-2)] text-xs uppercase tracking-wide">Classification</span>
          <span className="text-lg font-semibold text-white">{label}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[var(--muted-2)] text-xs uppercase tracking-wide">Confidence</span>
          <span className="text-lg font-semibold text-white">{probabilityText}</span>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
