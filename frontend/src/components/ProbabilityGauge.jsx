import { useEffect, useState } from "react";

const RISK_CONFIG = {
  "VERY LOW": "#22c55e",
  "LOW":      "#84cc16",
  "MODERATE": "#f59e0b",
  "HIGH":     "#f97316",
  "SEVERE":   "#ef4444",
};

function useCountUp(target, duration = 1000) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (target === null || target === undefined) { setValue(0); return; }
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setValue(target); clearInterval(timer); }
      else setValue(start);
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return value;
}

export default function ProbabilityGauge({ result }) {
  const displayed = useCountUp(result?.probability ?? null);
  const color = result ? (RISK_CONFIG[result.risk] || "#38bdf8") : "#334155";

  // SVG arc math
  const R = 70, CX = 90, CY = 90;
  const STROKE = 10;
  const circumference = Math.PI * R; // half-circle
  const pct = result ? (displayed / 100) : 0;
  const dashArray = circumference;
  const dashOffset = circumference * (1 - pct);

  // Tick marks
  const ticks = [0, 20, 40, 60, 80, 100];

  return (
    <div className="prob-gauge">
      <div className="pg-header">
        <span className="pg-icon">🎯</span>
        <h3 className="pg-title">Risk Gauge</h3>
      </div>
      <div className="pg-svg-wrap">
        <svg viewBox="0 0 180 100" className="pg-svg">
          {/* Track */}
          <path
            d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={STROKE}
            strokeLinecap="round"
          />
          {/* Fill arc */}
          <path
            d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
            fill="none"
            stroke={color}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={dashArray}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1), stroke 0.6s ease", filter: `drop-shadow(0 0 6px ${color}88)` }}
          />
          {/* Tick marks */}
          {ticks.map(t => {
            const angle = Math.PI * (t / 100); // 0 to PI
            const tx = CX - R * Math.cos(Math.PI - angle);
            const ty = CY - R * Math.sin(Math.PI - angle);
            const ox = CX - (R + 7) * Math.cos(Math.PI - angle);
            const oy = CY - (R + 7) * Math.sin(Math.PI - angle);
            return (
              <g key={t}>
                <line x1={tx} y1={ty} x2={ox} y2={oy} stroke="rgba(100,116,139,0.5)" strokeWidth="0.8" />
                <text x={ox} y={oy} textAnchor="middle" dominantBaseline="middle"
                  fill="rgba(100,116,139,0.7)" fontSize="6" fontWeight="600">
                  {t}
                </text>
              </g>
            );
          })}
          {/* Center value */}
          <text x={CX} y={CY - 10} textAnchor="middle" fill={color}
            fontSize="24" fontWeight="800" fontFamily="JetBrains Mono, monospace"
            style={{ transition: "fill 0.6s ease" }}>
            {displayed.toFixed(0)}
          </text>
          <text x={CX} y={CY + 8} textAnchor="middle" fill={color} fontSize="9" fontWeight="700" opacity={0.7}>
            {result ? result.risk : "—"}
          </text>
          <text x={CX} y={CY - 28} textAnchor="middle" fill="rgba(148,163,184,0.6)" fontSize="6" letterSpacing="1">
            PROBABILITY %
          </text>
        </svg>
      </div>
    </div>
  );
}
