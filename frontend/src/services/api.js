import axios from "axios";

export const BASE_URL = "http://localhost:8000";

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

export async function predictHailstorm(formData) {
  const payload = {
    avg_temp:     parseFloat(formData.avg_temp),
    min_temp:     parseFloat(formData.min_temp),
    max_temp:     parseFloat(formData.max_temp),
    wind_speed:   parseFloat(formData.wind_speed),
    air_pressure: parseFloat(formData.air_pressure),
    elevation:    parseFloat(formData.elevation),
    latitude:     parseFloat(formData.latitude),
    longitude:    parseFloat(formData.longitude),
    rainfall:     parseFloat(formData.rainfall),
  };
  const response = await client.post("/predict", payload);
  return response.data;
}

/**
 * Build per-district payload by blending the district's realistic
 * weather baseline with the user's global slider offsets.
 *
 * The sliders act as *deltas* on top of each district's own baseline,
 * so every district gets a meaningfully different prediction.
 */
export async function predictForDistrict(district, sliderOffsets = {}) {
  const base = district.base;

  const payload = {
    avg_temp:     clamp(base.avg_temp     + (sliderOffsets.temp_delta   ?? 0),   -20, 55),
    min_temp:     clamp(base.min_temp     + (sliderOffsets.temp_delta   ?? 0),   -20, 50),
    max_temp:     clamp(base.max_temp     + (sliderOffsets.temp_delta   ?? 0),   -10, 60),
    wind_speed:   clamp(base.wind_speed   * (sliderOffsets.wind_mult    ?? 1),     0, 200),
    air_pressure: clamp(base.air_pressure + (sliderOffsets.press_delta  ?? 0),   900, 1050),
    rainfall:     clamp(base.rainfall     * (sliderOffsets.rain_mult    ?? 1),     0, 400),
    elevation:    district.elevation,
    latitude:     district.lat,
    longitude:    district.lon,
  };

  return predictHailstorm(payload);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Batch predict all districts.
 * onProgress(done, total, districtId, result)
 */
export async function batchPredictDistricts(districts, sliderOffsets = {}, onProgress) {
  const results = {};
  for (let i = 0; i < districts.length; i++) {
    const d = districts[i];
    try {
      const res = await predictForDistrict(d, sliderOffsets);
      results[d.id] = { ...res, district: d };
    } catch {
      results[d.id] = { probability: 0, risk: "UNKNOWN", analyses: [], district: d };
    }
    if (onProgress) onProgress(i + 1, districts.length, d.id, results[d.id]);
    await new Promise(r => setTimeout(r, 60));
  }
  return results;
}

export default client;
