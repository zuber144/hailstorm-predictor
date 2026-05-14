import { useEffect, useState } from "react";

const RISK_CONFIG = {
  "VERY LOW": { color: "#22c55e", glow: "rgba(34,197,94,0.25)",  bg: "rgba(34,197,94,0.1)",  label: "Very Low"  },
  "LOW":      { color: "#84cc16", glow: "rgba(132,204,22,0.25)", bg: "rgba(132,204,22,0.1)", label: "Low"       },
  "MODERATE": { color: "#f59e0b", glow: "rgba(245,158,11,0.3)",  bg: "rgba(245,158,11,0.1)", label: "Moderate"  },
  "HIGH":     { color: "#f97316", glow: "rgba(249,115,22,0.3)",  bg: "rgba(249,115,22,0.1)", label: "High"      },
  "SEVERE":   { color: "#ef4444", glow: "rgba(239,68,68,0.35)",  bg: "rgba(239,68,68,0.1)",  label: "Severe"    },
};

function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (target === null) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setValue(target);
        clearInterval(timer);
      } else {
        setValue(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);

  return value;
}

export default function PredictionCard({ result }) {
  const displayed = useCountUp(result?.probability ?? null);
  const config = result ? RISK_CONFIG[result.risk] ?? RISK_CONFIG["MODERATE"] : null;

  if (!result) {
    return (
      <div className="prediction-card prediction-card--empty">
        <div className="empty-icon">🌤️</div>
        <p className="empty-title">No Prediction Yet</p>
        <p className="empty-sub">Fill in the weather parameters and click <strong>Predict</strong></p>
      </div>
    );
  }

  return (
    <div
      className="prediction-card"
      style={{
        "--risk-color": config.color,
        "--risk-glow": config.glow,
        "--risk-bg": config.bg,
        borderColor: config.color,
        boxShadow: `0 0 32px ${config.glow}, 0 0 0 1px ${config.color}22`,
      }}
    >
      <div className="pc-header">
        <span className="pc-label">Hailstorm Probability</span>
        <span
          className="pc-risk-badge"
          style={{ background: config.bg, color: config.color, border: `1px solid ${config.color}55` }}
        >
          {config.label}
        </span>
      </div>

      <div className="pc-value" style={{ color: config.color }}>
        {displayed.toFixed(1)}
        <span className="pc-percent">%</span>
      </div>

      <div className="pc-desc" style={{ color: config.color + "bb" }}>
        Risk Level: <strong>{result.risk}</strong>
      </div>
    </div>
  );
}
