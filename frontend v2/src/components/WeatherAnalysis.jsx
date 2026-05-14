const ICON_MAP = {
  "Heavy rainfall detected":               { icon: "🌧️", color: "#38bdf8" },
  "Strong wind conditions detected":        { icon: "💨", color: "#818cf8" },
  "Low pressure instability detected":      { icon: "📉", color: "#f59e0b" },
  "High atmospheric instability detected":  { icon: "🌡️", color: "#f97316" },
  "Atmospheric conditions are stable":      { icon: "✅", color: "#22c55e" },
};

function getConfig(text) {
  for (const [key, val] of Object.entries(ICON_MAP)) {
    if (text === key || text.startsWith(key.split(" ")[0])) return val;
  }
  return { icon: "ℹ️", color: "#94a3b8" };
}

export default function WeatherAnalysis({ analyses }) {
  if (!analyses || analyses.length === 0) {
    return (
      <div className="weather-analysis weather-analysis--empty">
        <div className="wa-header">
          <span className="wa-icon">🔍</span>
          <h3 className="wa-title">Weather Analysis</h3>
        </div>
        <p className="wa-empty">Run a prediction to see the weather analysis.</p>
      </div>
    );
  }

  return (
    <div className="weather-analysis">
      <div className="wa-header">
        <span className="wa-icon">🔍</span>
        <h3 className="wa-title">Weather Analysis</h3>
      </div>
      <ul className="wa-list">
        {analyses.map((item, idx) => {
          const { icon, color } = getConfig(item);
          return (
            <li key={idx} className="wa-item"
              style={{ animationDelay: `${idx * 100}ms`, borderLeft: `3px solid ${color}` }}
            >
              <span className="wa-item-icon">{icon}</span>
              <span className="wa-item-text" style={{ color: "#e2e8f0" }}>{item}</span>
              <span className="wa-dot" style={{ background: color }} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
