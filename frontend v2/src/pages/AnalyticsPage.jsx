import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine
} from "recharts";

const RISK_COLORS = {
  "VERY LOW": "#22c55e",
  "LOW":      "#84cc16",
  "MODERATE": "#f59e0b",
  "HIGH":     "#f97316",
  "SEVERE":   "#ef4444",
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="ct-label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="ct-row" style={{ color: p.color }}>
          <span>{p.name}:</span>
          <strong>{typeof p.value === "number" ? p.value.toFixed(1) : p.value}</strong>
        </div>
      ))}
    </div>
  );
}

function EmptyChart({ label }) {
  return (
    <div className="chart-empty">
      <div className="ce-icon">📊</div>
      <p className="ce-text">Run predictions to populate {label}</p>
    </div>
  );
}

export default function AnalyticsPage({ chartSeries, history }) {
  const hasData = chartSeries.length > 0;

  // Distribution buckets
  const distBuckets = [
    { label: "Very Low",  range: "0–20%",   count: 0, color: "#22c55e" },
    { label: "Low",       range: "20–40%",  count: 0, color: "#84cc16" },
    { label: "Moderate",  range: "40–60%",  count: 0, color: "#f59e0b" },
    { label: "High",      range: "60–80%",  count: 0, color: "#f97316" },
    { label: "Severe",    range: "80–100%", count: 0, color: "#ef4444" },
  ];
  if (hasData) {
    chartSeries.forEach(d => {
      const p = d.probability;
      if (p < 20) distBuckets[0].count++;
      else if (p < 40) distBuckets[1].count++;
      else if (p < 60) distBuckets[2].count++;
      else if (p < 80) distBuckets[3].count++;
      else distBuckets[4].count++;
    });
  }

  const stats = hasData ? {
    avg: (chartSeries.reduce((a, c) => a + c.probability, 0) / chartSeries.length).toFixed(1),
    max: Math.max(...chartSeries.map(d => d.probability)).toFixed(1),
    min: Math.min(...chartSeries.map(d => d.probability)).toFixed(1),
    total: history.length,
  } : null;

  return (
    <div className="analytics-page">
      <div className="page-header">
        <h2 className="page-title">📈 Analytics Dashboard</h2>
        <p className="page-subtitle">Historical prediction trends and atmospheric analysis</p>
      </div>

      {/* Stats Row */}
      {stats && (
        <div className="stats-row">
          {[
            { label: "Total Predictions", value: stats.total, icon: "🔢", color: "#38bdf8" },
            { label: "Avg Probability",   value: `${stats.avg}%`, icon: "📊", color: "#f59e0b" },
            { label: "Peak Risk",         value: `${stats.max}%`, icon: "🔺", color: "#ef4444" },
            { label: "Lowest Risk",       value: `${stats.min}%`, icon: "🔻", color: "#22c55e" },
          ].map((s, i) => (
            <div key={i} className="stat-card" style={{ "--stat-color": s.color }}>
              <div className="sc-icon">{s.icon}</div>
              <div className="sc-value" style={{ color: s.color }}>{s.value}</div>
              <div className="sc-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Charts Grid */}
      <div className="charts-grid">

        {/* Probability Trend */}
        <div className="chart-card chart-card--wide">
          <div className="chart-header">
            <h3>Hailstorm Probability Trend</h3>
            <span className="chart-badge">Last {chartSeries.length} predictions</span>
          </div>
          {hasData ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartSeries} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="probGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#38bdf8" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.08)" />
                <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={60} stroke="#f97316" strokeDasharray="4 4" opacity={0.5} label={{ value: "HIGH", fill: "#f97316", fontSize: 10 }} />
                <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="4 4" opacity={0.5} label={{ value: "SEVERE", fill: "#ef4444", fontSize: 10 }} />
                <Area type="monotone" dataKey="probability" name="Probability (%)" stroke="#38bdf8" fill="url(#probGrad)" strokeWidth={2} dot={{ fill: "#38bdf8", r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <EmptyChart label="the trend chart" />}
        </div>

        {/* Rainfall vs Probability */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Rainfall Trend</h3>
          </div>
          {hasData ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartSeries} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.08)" />
                <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 10 }} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="rainfall" name="Rainfall (mm)" fill="#6366f1" radius={[3, 3, 0, 0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart label="rainfall chart" />}
        </div>

        {/* Wind Speed Trend */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Wind Speed Trend</h3>
          </div>
          {hasData ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartSeries} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.08)" />
                <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 10 }} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="wind_speed" name="Wind (km/h)" stroke="#818cf8" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyChart label="wind chart" />}
        </div>

        {/* Pressure Trend */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Air Pressure Trend</h3>
          </div>
          {hasData ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartSeries} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="pressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.08)" />
                <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 10 }} />
                <YAxis domain={["auto", "auto"]} tick={{ fill: "#64748b", fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="air_pressure" name="Pressure (hPa)" stroke="#f59e0b" fill="url(#pressGrad)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <EmptyChart label="pressure chart" />}
        </div>

        {/* Risk Distribution */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Risk Distribution</h3>
          </div>
          {hasData ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={distBuckets} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.08)" />
                <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Predictions" radius={[3, 3, 0, 0]}>
                  {distBuckets.map((b, i) => (
                    <rect key={i} fill={b.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart label="distribution chart" />}
        </div>

      </div>
    </div>
  );
}
