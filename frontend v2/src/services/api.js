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

export async function predictForDistrict(district, weatherOverrides = {}) {
  const defaults = {
    avg_temp: 28, min_temp: 20, max_temp: 36,
    wind_speed: 8, air_pressure: 1005, rainfall: 18,
  };
  return predictHailstorm({
    ...defaults,
    ...weatherOverrides,
    latitude:  district.lat,
    longitude: district.lon,
    elevation: district.elevation,
  });
}

export async function batchPredictDistricts(districts, weatherOverrides = {}, onProgress) {
  const results = {};
  for (let i = 0; i < districts.length; i++) {
    const d = districts[i];
    try {
      const res = await predictForDistrict(d, weatherOverrides);
      results[d.id] = { ...res, district: d };
    } catch {
      results[d.id] = { probability: 0, risk: "UNKNOWN", analyses: [], district: d };
    }
    if (onProgress) onProgress(i + 1, districts.length, d.id, results[d.id]);
    await new Promise(r => setTimeout(r, 80));
  }
  return results;
}

export default client;
