import { useEffect, useState } from "react";

const SEGMENTS = [
  { threshold: 20,  color: "#22c55e", label: "Very Low" },
  { threshold: 40,  color: "#84cc16", label: "Low"      },
  { threshold: 60,  color: "#f59e0b", label: "Moderate" },
  { threshold: 80,  color: "#f97316", label: "High"     },
  { threshold: 100, color: "#ef4444", label: "Severe"   },
];

function getColor(pct) {
  for (const seg of SEGMENTS) {
    if (pct <= seg.threshold) return seg.color;
  }
  return "#ef4444";
}

const TOTAL_BLOCKS = 20;

export default function RiskMeter({ probability }) {
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    if (probability === null || probability === undefined) {
      setAnimated(0);
      return;
    }
    const timer = setTimeout(() => setAnimated(probability), 100);
    return () => clearTimeout(timer);
  }, [probability]);

  const filledBlocks = Math.round((animated / 100) * TOTAL_BLOCKS);
  const color = probability != null ? getColor(probability) : "#334155";

  return (
    <div className="risk-meter">
      <div className="rm-header">
        <span className="rm-title">
          <span className="rm-icon">⚡</span> Risk Meter
        </span>
        {probability != null && (
          <span className="rm-pct" style={{ color }}>
            {probability.toFixed(1)}%
          </span>
        )}
      </div>

      <div className="rm-track">
        {Array.from({ length: TOTAL_BLOCKS }).map((_, i) => {
          const blockThreshold = ((i + 1) / TOTAL_BLOCKS) * 100;
          const blockColor = getColor(blockThreshold);
          const isFilled = i < filledBlocks;
          return (
            <div
              key={i}
              className="rm-block"
              style={{
                background: isFilled ? blockColor : "rgba(255,255,255,0.05)",
                boxShadow: isFilled ? `0 0 6px ${blockColor}88` : "none",
                transitionDelay: `${i * 30}ms`,
              }}
            />
          );
        })}
      </div>

      <div className="rm-labels">
        {SEGMENTS.map(({ label, color: c }) => (
          <span key={label} className="rm-label" style={{ color: c }}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
