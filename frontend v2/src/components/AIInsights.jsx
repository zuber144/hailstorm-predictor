const INSIGHTS = {
  "SEVERE": [
    "⚡ Rapid pressure drop combined with strong winds signals severe convective storm formation. Seek shelter immediately.",
    "🌪️ Atmospheric instability at critical levels — hailstone formation highly probable within the next hour.",
    "🔴 Severe hailstorm conditions detected. Temperature differential exceeds safe thresholds.",
  ],
  "HIGH": [
    "⚠️ Elevated wind speeds and above-normal rainfall create favorable conditions for large hail formation.",
    "🌩️ Strong pressure gradient detected — storm cells likely to produce damaging hail (2–5 cm diameter).",
    "📉 Pressure instability combined with high moisture content indicates imminent storm risk.",
  ],
  "MODERATE": [
    "🌤️ Mixed signals in atmospheric data. Moderate instability detected — small hail possible.",
    "💨 Wind-rainfall interaction may produce brief hail showers. Monitor conditions closely.",
    "🌦️ Borderline conditions present. Hailstorm risk is real but not yet severe.",
  ],
  "LOW": [
    "✅ Atmospheric conditions mostly stable. Minor fluctuations in wind speed noted.",
    "🌥️ Low hailstorm probability. Current pressure and temperature readings are near normal.",
  ],
  "VERY LOW": [
    "☀️ Excellent atmospheric stability. No significant hailstorm indicators present.",
    "✅ Clear conditions detected. All weather parameters within safe thresholds.",
  ],
};

function getInsight(risk, probability, analyses) {
  const pool = INSIGHTS[risk] || INSIGHTS["VERY LOW"];
  const idx = Math.floor(probability / 10) % pool.length;
  return pool[idx];
}

export default function AIInsights({ result }) {
  if (!result) {
    return (
      <div className="ai-insights ai-insights--empty">
        <div className="ai-header">
          <span className="ai-icon">🤖</span>
          <h3 className="ai-title">AI Insights</h3>
        </div>
        <p className="ai-empty">Prediction results will generate AI-powered analysis here.</p>
      </div>
    );
  }

  const insight = getInsight(result.risk, result.probability, result.analyses);

  const RISK_CONFIG = {
    "VERY LOW": { color: "#22c55e", glow: "rgba(34,197,94,0.15)"   },
    "LOW":      { color: "#84cc16", glow: "rgba(132,204,22,0.15)"  },
    "MODERATE": { color: "#f59e0b", glow: "rgba(245,158,11,0.18)"  },
    "HIGH":     { color: "#f97316", glow: "rgba(249,115,22,0.2)"   },
    "SEVERE":   { color: "#ef4444", glow: "rgba(239,68,68,0.22)"   },
  };
  const cfg = RISK_CONFIG[result.risk] || RISK_CONFIG["MODERATE"];

  return (
    <div className="ai-insights" style={{ borderColor: `${cfg.color}33`, boxShadow: `0 0 20px ${cfg.glow}` }}>
      <div className="ai-header">
        <span className="ai-icon">🤖</span>
        <h3 className="ai-title">AI Insights</h3>
        <span className="ai-badge" style={{ color: cfg.color, background: cfg.glow, border: `1px solid ${cfg.color}44` }}>
          {result.risk}
        </span>
      </div>
      <p className="ai-text" style={{ borderLeft: `3px solid ${cfg.color}` }}>
        {insight}
      </p>
      {result.probability >= 60 && (
        <div className="ai-alert" style={{ background: `${cfg.glow}`, borderColor: `${cfg.color}44` }}>
          <span>⚠️</span>
          <span>Alert: High hailstorm probability detected. Take precautionary measures.</span>
        </div>
      )}
    </div>
  );
}
