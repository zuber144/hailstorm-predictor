const RISK_CONFIG = {
  "VERY LOW": { color: "#22c55e", bg: "rgba(34,197,94,0.12)"  },
  "LOW":      { color: "#84cc16", bg: "rgba(132,204,22,0.12)" },
  "MODERATE": { color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
  "HIGH":     { color: "#f97316", bg: "rgba(249,115,22,0.18)" },
  "SEVERE":   { color: "#ef4444", bg: "rgba(239,68,68,0.18)"  },
};

export default function HistoryPage({ history, onClear }) {
  if (history.length === 0) {
    return (
      <div className="history-page">
        <div className="page-header">
          <h2 className="page-title">📋 Prediction History</h2>
          <p className="page-subtitle">All previous prediction runs</p>
        </div>
        <div className="history-empty">
          <div className="he-icon">📋</div>
          <h3>No Predictions Yet</h3>
          <p>Run a prediction from the Dashboard to see history here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="history-page">
      <div className="page-header">
        <h2 className="page-title">📋 Prediction History</h2>
        <p className="page-subtitle">{history.length} prediction{history.length !== 1 ? "s" : ""} stored</p>
        <button className="clear-btn" onClick={onClear}>🗑️ Clear All</button>
      </div>

      <div className="history-table-wrap">
        <table className="history-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Time</th>
              <th>Location</th>
              <th>Temp (°C)</th>
              <th>Wind (km/h)</th>
              <th>Rainfall (mm)</th>
              <th>Pressure (hPa)</th>
              <th>Probability</th>
              <th>Risk</th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry, idx) => {
              const cfg = RISK_CONFIG[entry.output.risk] || { color: "#94a3b8", bg: "transparent" };
              return (
                <tr key={entry.id} className="history-row">
                  <td className="ht-num">{history.length - idx}</td>
                  <td className="ht-time">
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: "2-digit", minute: "2-digit", second: "2-digit"
                    })}
                  </td>
                  <td className="ht-loc">
                    <span className="mono">{Number(entry.input.latitude).toFixed(2)}°N</span>
                    <span className="mono">{Number(entry.input.longitude).toFixed(2)}°E</span>
                  </td>
                  <td className="mono">
                    {Number(entry.input.min_temp).toFixed(0)}–{Number(entry.input.max_temp).toFixed(0)}
                  </td>
                  <td className="mono">{Number(entry.input.wind_speed).toFixed(1)}</td>
                  <td className="mono">{Number(entry.input.rainfall).toFixed(1)}</td>
                  <td className="mono">{Number(entry.input.air_pressure).toFixed(0)}</td>
                  <td>
                    <span className="ht-prob" style={{ color: cfg.color }}>
                      {entry.output.probability.toFixed(1)}%
                    </span>
                  </td>
                  <td>
                    <span
                      className="ht-badge"
                      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}44` }}
                    >
                      {entry.output.risk}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
