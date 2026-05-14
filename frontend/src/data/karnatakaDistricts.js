// Karnataka districts — centroids + realistic per-district weather baselines
// Baselines derived from IMD historical data patterns:
//   Coastal (Udupi, DK, UK): high rainfall, high humidity, lower temp range
//   Western Ghats (Kodagu, Chikkamagaluru, Hassan): very high rainfall, cooler, low pressure
//   Northern dry (Bidar, Kalaburagi, Yadgir, Raichur, Vijayapura): low rainfall, hot, higher instability
//   Central (Chitradurga, Davanagere, Ballari): moderate, dry, high temp range
//   Bengaluru plateau: moderate, cooler nights, moderate rainfall
//   Southern (Mysuru, Mandya, Chamarajanagar): moderate rain, stable

export const KARNATAKA_DISTRICTS = [
  {
    id: "ballari", name: "Ballari", lat: 15.15, lon: 76.92, elevation: 450,
    base: { avg_temp: 31, min_temp: 22, max_temp: 40, wind_speed: 9,  air_pressure: 1002, rainfall: 10 },
  },
  {
    id: "bengaluru_u", name: "Bengaluru Urban", lat: 12.97, lon: 77.59, elevation: 920,
    base: { avg_temp: 26, min_temp: 18, max_temp: 33, wind_speed: 7,  air_pressure: 1008, rainfall: 20 },
  },
  {
    id: "bengaluru_r", name: "Bengaluru Rural", lat: 13.22, lon: 77.50, elevation: 850,
    base: { avg_temp: 26, min_temp: 17, max_temp: 34, wind_speed: 6,  air_pressure: 1008, rainfall: 18 },
  },
  {
    id: "belagavi", name: "Belagavi", lat: 15.85, lon: 74.50, elevation: 751,
    base: { avg_temp: 27, min_temp: 19, max_temp: 35, wind_speed: 10, air_pressure: 1004, rainfall: 28 },
  },
  {
    id: "bidar", name: "Bidar", lat: 17.91, lon: 77.52, elevation: 665,
    base: { avg_temp: 30, min_temp: 21, max_temp: 39, wind_speed: 11, air_pressure: 1000, rainfall: 8  },
  },
  {
    id: "chamarajanagar", name: "Chamarajanagar", lat: 11.92, lon: 77.17, elevation: 790,
    base: { avg_temp: 27, min_temp: 19, max_temp: 34, wind_speed: 6,  air_pressure: 1009, rainfall: 22 },
  },
  {
    id: "chikkaballapur", name: "Chikkaballapur", lat: 13.43, lon: 77.72, elevation: 820,
    base: { avg_temp: 26, min_temp: 17, max_temp: 34, wind_speed: 7,  air_pressure: 1007, rainfall: 16 },
  },
  {
    id: "chikkamagaluru", name: "Chikkamagaluru", lat: 13.32, lon: 75.77, elevation: 1090,
    base: { avg_temp: 22, min_temp: 14, max_temp: 30, wind_speed: 8,  air_pressure: 998,  rainfall: 55 },
  },
  {
    id: "chitradurga", name: "Chitradurga", lat: 14.23, lon: 76.40, elevation: 714,
    base: { avg_temp: 29, min_temp: 20, max_temp: 38, wind_speed: 9,  air_pressure: 1003, rainfall: 12 },
  },
  {
    id: "dakshina_kannada", name: "Dakshina Kannada", lat: 12.87, lon: 75.24, elevation: 110,
    base: { avg_temp: 27, min_temp: 22, max_temp: 32, wind_speed: 12, air_pressure: 1003, rainfall: 70 },
  },
  {
    id: "davanagere", name: "Davanagere", lat: 14.46, lon: 75.92, elevation: 597,
    base: { avg_temp: 29, min_temp: 20, max_temp: 38, wind_speed: 8,  air_pressure: 1003, rainfall: 14 },
  },
  {
    id: "dharwad", name: "Dharwad", lat: 15.46, lon: 75.01, elevation: 748,
    base: { avg_temp: 27, min_temp: 19, max_temp: 35, wind_speed: 10, air_pressure: 1004, rainfall: 25 },
  },
  {
    id: "gadag", name: "Gadag", lat: 15.41, lon: 75.62, elevation: 617,
    base: { avg_temp: 28, min_temp: 19, max_temp: 37, wind_speed: 9,  air_pressure: 1003, rainfall: 15 },
  },
  {
    id: "hassan", name: "Hassan", lat: 13.00, lon: 76.10, elevation: 985,
    base: { avg_temp: 24, min_temp: 16, max_temp: 32, wind_speed: 7,  air_pressure: 1005, rainfall: 38 },
  },
  {
    id: "haveri", name: "Haveri", lat: 14.79, lon: 75.40, elevation: 580,
    base: { avg_temp: 28, min_temp: 19, max_temp: 37, wind_speed: 9,  air_pressure: 1003, rainfall: 20 },
  },
  {
    id: "kalaburagi", name: "Kalaburagi", lat: 17.33, lon: 76.82, elevation: 449,
    base: { avg_temp: 31, min_temp: 22, max_temp: 40, wind_speed: 11, air_pressure: 1000, rainfall: 7  },
  },
  {
    id: "kodagu", name: "Kodagu", lat: 12.34, lon: 75.74, elevation: 1090,
    base: { avg_temp: 20, min_temp: 13, max_temp: 27, wind_speed: 9,  air_pressure: 996,  rainfall: 80 },
  },
  {
    id: "kolar", name: "Kolar", lat: 13.14, lon: 78.13, elevation: 915,
    base: { avg_temp: 26, min_temp: 17, max_temp: 34, wind_speed: 7,  air_pressure: 1007, rainfall: 17 },
  },
  {
    id: "koppal", name: "Koppal", lat: 15.35, lon: 76.15, elevation: 503,
    base: { avg_temp: 30, min_temp: 21, max_temp: 39, wind_speed: 9,  air_pressure: 1002, rainfall: 10 },
  },
  {
    id: "mandya", name: "Mandya", lat: 12.52, lon: 76.90, elevation: 760,
    base: { avg_temp: 27, min_temp: 19, max_temp: 34, wind_speed: 6,  air_pressure: 1007, rainfall: 22 },
  },
  {
    id: "mysuru", name: "Mysuru", lat: 12.30, lon: 76.65, elevation: 763,
    base: { avg_temp: 26, min_temp: 18, max_temp: 33, wind_speed: 7,  air_pressure: 1007, rainfall: 24 },
  },
  {
    id: "raichur", name: "Raichur", lat: 16.20, lon: 77.36, elevation: 407,
    base: { avg_temp: 32, min_temp: 23, max_temp: 41, wind_speed: 11, air_pressure: 1000, rainfall: 6  },
  },
  {
    id: "ramanagara", name: "Ramanagara", lat: 12.72, lon: 77.28, elevation: 830,
    base: { avg_temp: 26, min_temp: 18, max_temp: 33, wind_speed: 6,  air_pressure: 1008, rainfall: 20 },
  },
  {
    id: "shivamogga", name: "Shivamogga", lat: 13.93, lon: 75.57, elevation: 575,
    base: { avg_temp: 26, min_temp: 18, max_temp: 34, wind_speed: 8,  air_pressure: 1003, rainfall: 45 },
  },
  {
    id: "tumakuru", name: "Tumakuru", lat: 13.34, lon: 77.10, elevation: 816,
    base: { avg_temp: 27, min_temp: 18, max_temp: 35, wind_speed: 7,  air_pressure: 1006, rainfall: 16 },
  },
  {
    id: "udupi", name: "Udupi", lat: 13.34, lon: 74.74, elevation: 12,
    base: { avg_temp: 28, min_temp: 23, max_temp: 33, wind_speed: 13, air_pressure: 1003, rainfall: 75 },
  },
  {
    id: "uttara_kannada", name: "Uttara Kannada", lat: 14.80, lon: 74.68, elevation: 220,
    base: { avg_temp: 27, min_temp: 21, max_temp: 33, wind_speed: 11, air_pressure: 1003, rainfall: 60 },
  },
  {
    id: "vijayapura", name: "Vijayapura", lat: 16.83, lon: 75.72, elevation: 594,
    base: { avg_temp: 30, min_temp: 21, max_temp: 39, wind_speed: 10, air_pressure: 1001, rainfall: 8  },
  },
  {
    id: "yadgir", name: "Yadgir", lat: 16.77, lon: 77.13, elevation: 434,
    base: { avg_temp: 31, min_temp: 22, max_temp: 40, wind_speed: 11, air_pressure: 1000, rainfall: 7  },
  },
  {
    id: "vijayanagara", name: "Vijayanagara", lat: 15.03, lon: 76.40, elevation: 480,
    base: { avg_temp: 30, min_temp: 21, max_temp: 39, wind_speed: 9,  air_pressure: 1002, rainfall: 11 },
  },
];
