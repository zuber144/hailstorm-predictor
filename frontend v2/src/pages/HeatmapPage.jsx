import { useState, useEffect, useRef } from "react";
import { KARNATAKA_DISTRICTS } from "../data/karnatakaDistricts";
import { batchPredictDistricts } from "../services/api";

const RISK_CONFIG = {
  "VERY LOW": { color: "#22c55e", bg: "rgba(34,197,94,0.15)"  },
  "LOW":      { color: "#84cc16", bg: "rgba(132,204,22,0.15)" },
  "MODERATE": { color: "#f59e0b", bg: "rgba(245,158,11,0.18)" },
  "HIGH":     { color: "#f97316", bg: "rgba(249,115,22,0.2)"  },
  "SEVERE":   { color: "#ef4444", bg: "rgba(239,68,68,0.22)"  },
  "UNKNOWN":  { color: "#475569", bg: "rgba(71,85,105,0.15)"  },
};

function getRiskColor(probability) {
  if (probability === undefined) return "#1e3a5f";
  if (probability < 20)  return "#22c55e";
  if (probability < 40)  return "#84cc16";
  if (probability < 60)  return "#f59e0b";
  if (probability < 80)  return "#f97316";
  return "#ef4444";
}

function getOpacity(probability) {
  if (probability === undefined) return 0.15;
  return 0.2 + (probability / 100) * 0.6;
}

// Normalize lat/lon to SVG coordinates for Karnataka bounding box
// Karnataka: lat 11.5–18.5, lon 74.0–78.6
const LAT_MIN = 11.4, LAT_MAX = 18.6;
const LON_MIN = 74.0, LON_MAX = 78.7;
const SVG_W = 500, SVG_H = 620;

function toSVG(lat, lon) {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * SVG_W;
  const y = SVG_H - ((lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * SVG_H;
  return [x, y];
}

// Approximate district "bubble" radii based on rough area
const DISTRICT_RADIUS = {
  uttara_kannada: 42, belagavi: 40, chitradurga: 38, tumakuru: 36,
  mysuru: 34, ballari: 34, kalaburagi: 34, dakshina_kannada: 28,
  shivamogga: 30, hassan: 30, chikkamagaluru: 28, dharwad: 26,
  raichur: 30, vijayapura: 32, bidar: 24,
};

function getRadius(id) {
  return DISTRICT_RADIUS[id] || 22;
}

export default function HeatmapPage() {
  const [districtData, setDistrictData] = useState({});
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hoveredDistrict, setHoveredDistrict] = useState(null);
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0 });
  const [weatherParams, setWeatherParams] = useState({
    avg_temp: 28, min_temp: 20, max_temp: 36,
    wind_speed: 8, air_pressure: 1005, rainfall: 18,
  });
  const svgRef = useRef(null);

  async function runHeatmap() {
    setLoading(true);
    setProgress(0);
    setDistrictData({});
    try {
      const results = await batchPredictDistricts(
        KARNATAKA_DISTRICTS,
        weatherParams,
        (done, total) => setProgress(Math.round((done / total) * 100))
      );
      setDistrictData(results);
    } catch (err) {
      console.error("Batch predict error:", err);
    } finally {
      setLoading(false);
    }
  }

  function handleMouseEnter(district, e) {
    const svgRect = svgRef.current?.getBoundingClientRect();
    if (!svgRect) return;
    setHoveredDistrict(district);
    setTooltip({ visible: true });
  }

  function handleMouseMove(e) {
    if (!hoveredDistrict) return;
    const svgRect = svgRef.current?.getBoundingClientRect();
    if (!svgRect) return;
    setTooltip({ visible: true, x: e.clientX - svgRect.left, y: e.clientY - svgRect.top });
  }

  function handleMouseLeave() {
    setHoveredDistrict(null);
    setTooltip({ visible: false });
  }

  const hasData = Object.keys(districtData).length > 0;
  const hd = hoveredDistrict ? districtData[hoveredDistrict.id] : null;

  // Count by risk level
  const riskCounts = { "VERY LOW": 0, "LOW": 0, "MODERATE": 0, "HIGH": 0, "SEVERE": 0 };
  if (hasData) {
    Object.values(districtData).forEach(d => {
      if (riskCounts[d.risk] !== undefined) riskCounts[d.risk]++;
    });
  }

  // Top 5 at-risk districts
  const topRisk = hasData
    ? Object.values(districtData)
        .sort((a, b) => b.probability - a.probability)
        .slice(0, 5)
    : [];

  return (
    <div className="heatmap-page">
      <div className="page-header">
        <h2 className="page-title">🗺️ Karnataka Heatmap</h2>
        <p className="page-subtitle">District-level hailstorm risk visualization across Karnataka</p>
      </div>

      <div className="heatmap-layout">

        {/* Left: Controls + Legend + Top Districts */}
        <div className="heatmap-sidebar">

          {/* Weather Controls */}
          <div className="hm-panel">
            <div className="hm-panel-header">
              <span>🌤️</span>
              <h3>Weather Parameters</h3>
            </div>
            <div className="hm-controls">
              {[
                { key: "avg_temp",    label: "Avg Temp",    unit: "°C",   min: 5,   max: 50  },
                { key: "wind_speed",  label: "Wind Speed",  unit: "km/h", min: 0,   max: 100 },
                { key: "rainfall",    label: "Rainfall",    unit: "mm",   min: 0,   max: 300 },
                { key: "air_pressure",label: "Pressure",    unit: "hPa",  min: 950, max: 1050},
                { key: "min_temp",    label: "Min Temp",    unit: "°C",   min: 0,   max: 40  },
                { key: "max_temp",    label: "Max Temp",    unit: "°C",   min: 10,  max: 55  },
              ].map(({ key, label, unit, min, max }) => (
                <div key={key} className="hm-control-row">
                  <label className="hm-ctrl-label">{label}</label>
                  <div className="hm-ctrl-right">
                    <input
                      type="range" min={min} max={max} step="0.5"
                      value={weatherParams[key]}
                      onChange={e => setWeatherParams(p => ({ ...p, [key]: parseFloat(e.target.value) }))}
                      className="hm-slider"
                    />
                    <span className="hm-ctrl-val">{weatherParams[key]}{unit}</span>
                  </div>
                </div>
              ))}
            </div>
            <button
              className="hm-run-btn"
              onClick={runHeatmap}
              disabled={loading}
            >
              {loading ? (
                <><span className="spinner" /> Analyzing {progress}%</>
              ) : (
                <><span>🚀</span> Generate Heatmap</>
              )}
            </button>
          </div>

          {/* Legend */}
          <div className="hm-panel">
            <div className="hm-panel-header">
              <span>🎨</span>
              <h3>Risk Legend</h3>
            </div>
            <div className="hm-legend">
              {[
                { label: "Very Low",  range: "0–20%",   color: "#22c55e" },
                { label: "Low",       range: "20–40%",  color: "#84cc16" },
                { label: "Moderate",  range: "40–60%",  color: "#f59e0b" },
                { label: "High",      range: "60–80%",  color: "#f97316" },
                { label: "Severe",    range: "80–100%", color: "#ef4444" },
              ].map(({ label, range, color }) => (
                <div key={label} className="legend-row">
                  <div className="legend-swatch" style={{ background: color, boxShadow: `0 0 8px ${color}66` }} />
                  <span className="legend-label">{label}</span>
                  <span className="legend-range">{range}</span>
                  {hasData && <span className="legend-count" style={{ color }}>{riskCounts[label.replace(" ", "_").toUpperCase()] ?? riskCounts[label.toUpperCase()] ?? 0}</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Top At-Risk */}
          {topRisk.length > 0 && (
            <div className="hm-panel">
              <div className="hm-panel-header">
                <span>⚠️</span>
                <h3>Top Risk Districts</h3>
              </div>
              <div className="top-risk-list">
                {topRisk.map((d, i) => {
                  const cfg = RISK_CONFIG[d.risk] || RISK_CONFIG.UNKNOWN;
                  return (
                    <div key={d.district.id} className="top-risk-row">
                      <span className="tr-rank" style={{ color: cfg.color }}>#{i + 1}</span>
                      <span className="tr-name">{d.district.name}</span>
                      <span className="tr-prob" style={{ color: cfg.color }}>{d.probability.toFixed(1)}%</span>
                      <span className="tr-badge" style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}55` }}>
                        {d.risk}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: SVG Map */}
        <div className="heatmap-map-container">
          <div className="heatmap-map-wrap">
            {/* Karnataka outline */}
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="heatmap-svg"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              {/* Background grid */}
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(56,189,248,0.05)" strokeWidth="0.5"/>
                </pattern>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>
              <rect width={SVG_W} height={SVG_H} fill="url(#grid)" />

              {/* State label */}
              <text x={SVG_W / 2} y="22" textAnchor="middle" fill="rgba(56,189,248,0.5)" fontSize="14" fontWeight="600" letterSpacing="3">
                KARNATAKA
              </text>
              <text x={SVG_W / 2} y="38" textAnchor="middle" fill="rgba(56,189,248,0.3)" fontSize="9" letterSpacing="2">
                {KARNATAKA_DISTRICTS.length} DISTRICTS
              </text>

              {/* Lat/Lon reference lines */}
              {[12, 14, 16, 18].map(lat => {
                const [, y] = toSVG(lat, LON_MIN);
                return (
                  <g key={lat}>
                    <line x1={0} y1={y} x2={SVG_W} y2={y} stroke="rgba(56,189,248,0.06)" strokeWidth="0.5" strokeDasharray="4 4"/>
                    <text x={4} y={y - 3} fill="rgba(56,189,248,0.25)" fontSize="8">{lat}°N</text>
                  </g>
                );
              })}
              {[74, 75, 76, 77, 78].map(lon => {
                const [x] = toSVG(LAT_MIN, lon);
                return (
                  <g key={lon}>
                    <line x1={x} y1={0} x2={x} y2={SVG_H} stroke="rgba(56,189,248,0.06)" strokeWidth="0.5" strokeDasharray="4 4"/>
                    <text x={x + 3} y={SVG_H - 4} fill="rgba(56,189,248,0.25)" fontSize="8">{lon}°E</text>
                  </g>
                );
              })}

              {/* Districts */}
              {KARNATAKA_DISTRICTS.map(district => {
                const [cx, cy] = toSVG(district.lat, district.lon);
                const data = districtData[district.id];
                const prob = data?.probability;
                const risk = data?.risk || "UNKNOWN";
                const color = hasData ? getRiskColor(prob) : "#1e3a5f";
                const opacity = hasData ? getOpacity(prob) : 0.3;
                const r = getRadius(district.id);
                const isHovered = hoveredDistrict?.id === district.id;

                return (
                  <g key={district.id}
                    style={{ cursor: "pointer" }}
                    onMouseEnter={e => handleMouseEnter(district, e)}
                  >
                    {/* Outer glow ring */}
                    {hasData && (
                      <circle
                        cx={cx} cy={cy}
                        r={r + (isHovered ? 10 : 6)}
                        fill={color}
                        opacity={isHovered ? 0.15 : 0.06}
                        style={{ transition: "all 0.2s ease" }}
                      />
                    )}
                    {/* Main circle */}
                    <circle
                      cx={cx} cy={cy} r={r}
                      fill={color}
                      fillOpacity={opacity}
                      stroke={color}
                      strokeWidth={isHovered ? 2 : 1}
                      strokeOpacity={0.8}
                      filter={isHovered ? "url(#glow)" : undefined}
                      style={{ transition: "all 0.2s ease" }}
                    />
                    {/* Probability text */}
                    {hasData && prob !== undefined && (
                      <text
                        x={cx} y={cy + 1}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={color}
                        fontSize={r > 26 ? "10" : "8"}
                        fontWeight="700"
                        style={{ pointerEvents: "none" }}
                      >
                        {prob.toFixed(0)}%
                      </text>
                    )}
                    {/* District name */}
                    <text
                      x={cx} y={cy + r + 10}
                      textAnchor="middle"
                      fill="rgba(241,245,249,0.7)"
                      fontSize="7"
                      fontWeight="500"
                      style={{ pointerEvents: "none" }}
                    >
                      {district.name.length > 14 ? district.name.slice(0, 12) + "…" : district.name}
                    </text>
                  </g>
                );
              })}

              {/* Loading overlay */}
              {loading && (
                <g>
                  <rect width={SVG_W} height={SVG_H} fill="rgba(15,23,42,0.7)" />
                  <text x={SVG_W / 2} y={SVG_H / 2 - 10} textAnchor="middle" fill="#38bdf8" fontSize="14" fontWeight="600">
                    Analyzing Districts…
                  </text>
                  <text x={SVG_W / 2} y={SVG_H / 2 + 12} textAnchor="middle" fill="#64748b" fontSize="11">
                    {progress}% complete
                  </text>
                  {/* Progress bar */}
                  <rect x={SVG_W * 0.2} y={SVG_H / 2 + 28} width={SVG_W * 0.6} height={6} rx={3} fill="rgba(56,189,248,0.15)" />
                  <rect x={SVG_W * 0.2} y={SVG_H / 2 + 28} width={SVG_W * 0.6 * (progress / 100)} height={6} rx={3} fill="#38bdf8" />
                </g>
              )}

              {/* Empty state */}
              {!hasData && !loading && (
                <g>
                  <text x={SVG_W / 2} y={SVG_H / 2 - 10} textAnchor="middle" fill="rgba(56,189,248,0.5)" fontSize="13">
                    Set parameters and click
                  </text>
                  <text x={SVG_W / 2} y={SVG_H / 2 + 10} textAnchor="middle" fill="rgba(56,189,248,0.5)" fontSize="13" fontWeight="700">
                    "Generate Heatmap"
                  </text>
                </g>
              )}

              {/* Hover tooltip inside SVG */}
              {tooltip.visible && hoveredDistrict && hd && (
                (() => {
                  const [cx, cy] = toSVG(hoveredDistrict.lat, hoveredDistrict.lon);
                  const tx = cx > SVG_W * 0.6 ? cx - 140 : cx + 20;
                  const ty = cy > SVG_H * 0.7 ? cy - 120 : cy;
                  const cfg = RISK_CONFIG[hd.risk] || RISK_CONFIG.UNKNOWN;
                  return (
                    <g>
                      <rect x={tx} y={ty} width={130} height={100} rx={8} fill="rgba(15,23,42,0.97)" stroke={cfg.color} strokeWidth="1" opacity={0.97} />
                      <text x={tx + 10} y={ty + 18} fill="#f1f5f9" fontSize="10" fontWeight="700">{hoveredDistrict.name}</text>
                      <line x1={tx + 6} y1={ty + 24} x2={tx + 124} y2={ty + 24} stroke="rgba(56,189,248,0.2)" />
                      <text x={tx + 10} y={ty + 40} fill={cfg.color} fontSize="18" fontWeight="800">{hd.probability?.toFixed(1)}%</text>
                      <text x={tx + 85} y={ty + 40} fill={cfg.color} fontSize="9" fontWeight="700">{hd.risk}</text>
                      <text x={tx + 10} y={ty + 60} fill="#64748b" fontSize="8">Lat: {hoveredDistrict.lat}° Lon: {hoveredDistrict.lon}°</text>
                      <text x={tx + 10} y={ty + 74} fill="#64748b" fontSize="8">Elevation: {hoveredDistrict.elevation}m</text>
                      {hd.analyses?.[0] && (
                        <text x={tx + 10} y={ty + 90} fill="rgba(241,245,249,0.6)" fontSize="7.5">{hd.analyses[0]}</text>
                      )}
                    </g>
                  );
                })()
              )}
            </svg>
          </div>

          {/* Map Footer */}
          <div className="heatmap-map-footer">
            <span>📍 Karnataka, India</span>
            <span>•</span>
            <span>Lat 11.5°–18.5°N, Lon 74.0°–78.7°E</span>
            <span>•</span>
            <span>{KARNATAKA_DISTRICTS.length} Districts</span>
            {hasData && <><span>•</span><span style={{ color: "#22c55e" }}>✓ Last updated just now</span></>}
          </div>
        </div>
      </div>
    </div>
  );
}
