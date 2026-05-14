import { useState, useEffect } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { KARNATAKA_DISTRICTS } from "../data/karnatakaDistricts";
import { batchPredictDistricts } from "../services/api";

/* ── Risk helpers ─────────────────────────────────────────────────────────── */
const RISK_CONFIG = {
  "VERY LOW": { color: "#22c55e", label: "Very Low"  },
  "LOW":      { color: "#84cc16", label: "Low"       },
  "MODERATE": { color: "#f59e0b", label: "Moderate"  },
  "HIGH":     { color: "#f97316", label: "High"      },
  "SEVERE":   { color: "#ef4444", label: "Severe"    },
  "UNKNOWN":  { color: "#475569", label: "Unknown"   },
};

function getRiskColor(probability) {
  if (probability == null) return "#1e3a5f";
  if (probability < 20)   return "#22c55e";
  if (probability < 40)   return "#84cc16";
  if (probability < 60)   return "#f59e0b";
  if (probability < 80)   return "#f97316";
  return "#ef4444";
}

function getRiskLabel(probability) {
  if (probability == null) return "UNKNOWN";
  if (probability < 20)   return "VERY LOW";
  if (probability < 40)   return "LOW";
  if (probability < 60)   return "MODERATE";
  if (probability < 80)   return "HIGH";
  return "SEVERE";
}

/* ── Build GeoJSON from district centroids (circle polygons) ─────────────── */
// Each district becomes a filled circle polygon on the real map.
// Radius scales with map zoom — we approximate each district as a
// 0.45° radius polygon (≈ 50 km) for realistic coverage.
function makeCirclePolygon(lat, lon, radiusDeg = 0.45, points = 32) {
  const coords = [];
  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * 2 * Math.PI;
    coords.push([lon + radiusDeg * Math.cos(angle), lat + radiusDeg * Math.sin(angle)]);
  }
  return { type: "Polygon", coordinates: [coords] };
}

function buildGeoJSON(districtData) {
  return {
    type: "FeatureCollection",
    features: KARNATAKA_DISTRICTS.map(d => {
      const result = districtData[d.id];
      const prob = result?.probability ?? null;
      return {
        type: "Feature",
        geometry: makeCirclePolygon(d.lat, d.lon),
        properties: {
          id: d.id,
          name: d.name,
          probability: prob,
          risk: prob != null ? getRiskLabel(prob) : "UNKNOWN",
          analyses: result?.analyses ?? [],
          elevation: d.elevation,
          lat: d.lat,
          lon: d.lon,
          base: d.base,
        },
      };
    }),
  };
}

/* ── Map bounds fitter ───────────────────────────────────────────────────── */
function MapBoundsFitter() {
  const map = useMap();
  useEffect(() => {
    // Karnataka bounding box
    map.fitBounds([[11.5, 74.0], [18.5, 78.7]], { padding: [20, 20] });
  }, [map]);
  return null;
}

/* ── GeoJSON layer — key forces full re-mount when data changes ───────────── */
function HeatLayer({ geoData, hasData, layerKey }) {
  function style(feature) {
    const { probability } = feature.properties;
    const color = hasData ? getRiskColor(probability) : "rgba(56,189,248,0.4)";
    const fillOpacity = hasData ? 0.22 + (probability / 100) * 0.55 : 0.13;
    return {
      fillColor: color,
      fillOpacity,
      color: color,
      weight: hasData ? 1.5 : 1,
      opacity: 0.8,
    };
  }

  function onEachFeature(feature, layer) {
    const p = feature.properties;
    const cfg = RISK_CONFIG[p.risk] || RISK_CONFIG.UNKNOWN;

    layer.on({
      mouseover(e) {
        e.target.setStyle({
          fillOpacity: hasData ? Math.min(0.9, 0.22 + (p.probability / 100) * 0.55 + 0.22) : 0.28,
          weight: 2.5,
          color: cfg.color,
        });
        e.target.bringToFront();
      },
      mouseout(e) {
        e.target.setStyle(style(feature));
      },
    });

    const tooltipHTML = hasData && p.probability != null
      ? `<div class="map-tooltip">
          <div class="mt-name">${p.name}</div>
          <div class="mt-prob" style="color:${cfg.color}">${p.probability.toFixed(1)}%</div>
          <div class="mt-risk" style="background:${cfg.color}22;color:${cfg.color};border:1px solid ${cfg.color}55">${p.risk}</div>
          ${p.analyses && p.analyses[0] ? `<div class="mt-analysis">${p.analyses[0]}</div>` : ""}
          <div class="mt-meta">Elev: ${p.elevation}m &nbsp;·&nbsp; ${p.lat.toFixed(2)}°N ${p.lon.toFixed(2)}°E</div>
         </div>`
      : `<div class="map-tooltip">
          <div class="mt-name">${p.name}</div>
          <div class="mt-meta">Run analysis to see risk data</div>
         </div>`;

    layer.bindTooltip(tooltipHTML, {
      className: "leaflet-tooltip-custom",
      sticky: true,
      opacity: 1,
      direction: "auto",
    });
  }

  return (
    <GeoJSON
      key={layerKey}
      data={geoData}
      style={style}
      onEachFeature={onEachFeature}
    />
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function HeatmapPage() {
  const [districtData, setDistrictData] = useState({});
  const [loading, setLoading]           = useState(false);
  const [progress, setProgress]         = useState(0);
  const [layerKey, setLayerKey]         = useState(0);
  const [sliders, setSliders]           = useState({
    temp_delta:  0,
    wind_mult:   1.0,
    rain_mult:   1.0,
    press_delta: 0,
  });

  const hasData = Object.keys(districtData).length > 0;
  // Always build geoData — shows faint outlines before analysis, filled after
  const geoData = buildGeoJSON(districtData);

  async function runAnalysis() {
    setLoading(true);
    setProgress(0);
    setDistrictData({});
    try {
      const results = await batchPredictDistricts(
        KARNATAKA_DISTRICTS,
        sliders,
        (done, total) => setProgress(Math.round((done / total) * 100))
      );
      setDistrictData(results);
      setLayerKey(k => k + 1);
    } catch (err) {
      console.error("Batch predict error:", err);
    } finally {
      setLoading(false);
    }
  }

  // Derived stats
  const riskCounts = { "VERY LOW": 0, LOW: 0, MODERATE: 0, HIGH: 0, SEVERE: 0 };
  const topRisk = [];
  if (hasData) {
    Object.values(districtData).forEach(d => {
      if (riskCounts[d.risk] !== undefined) riskCounts[d.risk]++;
    });
    Object.values(districtData)
      .sort((a, b) => b.probability - a.probability)
      .slice(0, 5)
      .forEach(d => topRisk.push(d));
  }

  return (
    <div className="heatmap-page">
      <div className="page-header">
        <h2 className="page-title">🗺️ Karnataka Heatmap</h2>
        <p className="page-subtitle">Real-map district-level hailstorm risk — per-district weather baselines</p>
      </div>

      <div className="heatmap-layout">

        {/* ── Sidebar ─────────────────────────────────────────────────── */}
        <div className="heatmap-sidebar">

          {/* Condition modifiers */}
          <div className="hm-panel">
            <div className="hm-panel-header"><span>🌤️</span><h3>Condition Modifiers</h3></div>
            <p className="hm-panel-hint">
              Sliders shift each district's own baseline — so results stay varied.
            </p>
            <div className="hm-controls">
              {[
                { key: "temp_delta",  label: "Temp Shift",      fmt: v => `${v > 0 ? "+" : ""}${v}°C`,   min: -10, max: 15,  step: 0.5  },
                { key: "wind_mult",   label: "Wind Multiplier", fmt: v => `×${v.toFixed(1)}`,             min: 0.3, max: 3.0, step: 0.1  },
                { key: "rain_mult",   label: "Rain Multiplier", fmt: v => `×${v.toFixed(1)}`,             min: 0.0, max: 4.0, step: 0.1  },
                { key: "press_delta", label: "Pressure Shift",  fmt: v => `${v > 0 ? "+" : ""}${v} hPa`, min: -20, max: 10,  step: 1    },
              ].map(({ key, label, fmt, min, max, step }) => (
                <div key={key} className="hm-control-row">
                  <label className="hm-ctrl-label">{label}</label>
                  <div className="hm-ctrl-right">
                    <input
                      type="range" min={min} max={max} step={step}
                      value={sliders[key]}
                      onChange={e => setSliders(p => ({ ...p, [key]: parseFloat(e.target.value) }))}
                      className="hm-slider"
                    />
                    <span className="hm-ctrl-val">{fmt(sliders[key])}</span>
                  </div>
                </div>
              ))}
            </div>
            <button className="hm-run-btn" onClick={runAnalysis} disabled={loading}>
              {loading
                ? <><span className="spinner" /> Analyzing… {progress}%</>
                : <><span>🚀</span> Analyze All Districts</>}
            </button>
            {loading && (
              <div className="hm-progress-bar">
                <div className="hm-progress-fill" style={{ width: `${progress}%` }} />
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="hm-panel">
            <div className="hm-panel-header"><span>🎨</span><h3>Risk Legend</h3></div>
            <div className="hm-legend">
              {[
                { label: "Very Low",  range: "0–20%",   color: "#22c55e", key: "VERY LOW"  },
                { label: "Low",       range: "20–40%",  color: "#84cc16", key: "LOW"       },
                { label: "Moderate",  range: "40–60%",  color: "#f59e0b", key: "MODERATE"  },
                { label: "High",      range: "60–80%",  color: "#f97316", key: "HIGH"      },
                { label: "Severe",    range: "80–100%", color: "#ef4444", key: "SEVERE"    },
              ].map(({ label, range, color, key }) => (
                <div key={key} className="legend-row">
                  <div className="legend-swatch" style={{ background: color, boxShadow: `0 0 7px ${color}55` }} />
                  <span className="legend-label">{label}</span>
                  <span className="legend-range">{range}</span>
                  {hasData && <span className="legend-count" style={{ color }}>{riskCounts[key] ?? 0}</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Top at-risk */}
          {topRisk.length > 0 && (
            <div className="hm-panel">
              <div className="hm-panel-header"><span>⚠️</span><h3>Highest Risk</h3></div>
              <div className="top-risk-list">
                {topRisk.map((d, i) => {
                  const cfg = RISK_CONFIG[d.risk] || RISK_CONFIG.UNKNOWN;
                  return (
                    <div key={d.district.id} className="top-risk-row">
                      <span className="tr-rank" style={{ color: cfg.color }}>#{i + 1}</span>
                      <span className="tr-name">{d.district.name}</span>
                      <span className="tr-prob" style={{ color: cfg.color }}>{d.probability.toFixed(1)}%</span>
                      <span className="tr-badge" style={{ background: `${cfg.color}18`, color: cfg.color, border: `1px solid ${cfg.color}44` }}>
                        {d.risk}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ── Map ─────────────────────────────────────────────────────── */}
        <div className="heatmap-map-container">
          <div className="heatmap-map-wrap">
            <MapContainer
              center={[15.0, 76.5]}
              zoom={7}
              style={{ width: "100%", height: "600px" }}
              zoomControl={true}
              scrollWheelZoom={true}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                subdomains="abcd"
                maxZoom={19}
              />
              <MapBoundsFitter />
              <HeatLayer geoData={geoData} hasData={hasData} layerKey={layerKey} />
            </MapContainer>

            {/* Loading overlay */}
            {loading && (
              <div className="map-loading-overlay">
                <div className="mlo-content">
                  <div className="mlo-spinner" />
                  <div className="mlo-text">Analyzing {KARNATAKA_DISTRICTS.length} districts…</div>
                  <div className="mlo-pct">{progress}%</div>
                  <div className="mlo-bar"><div className="mlo-fill" style={{ width: `${progress}%` }} /></div>
                </div>
              </div>
            )}

            {/* Empty hint */}
            {!hasData && !loading && (
              <div className="map-empty-hint">
                <span>👆 Set conditions and click <strong>Analyze All Districts</strong></span>
              </div>
            )}
          </div>

          <div className="heatmap-map-footer">
            <span>📍 Karnataka, India</span>
            <span>•</span>
            <span>30 Districts · Real basemap</span>
            <span>•</span>
            <span>Per-district weather baselines</span>
            {hasData && <><span>•</span><span style={{ color: "#22c55e" }}>✓ Analysis complete</span></>}
          </div>
        </div>

      </div>
    </div>
  );
}
