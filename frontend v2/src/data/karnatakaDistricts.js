// Karnataka districts with representative lat/lon centroids
export const KARNATAKA_DISTRICTS = [
  { id: "ballari",       name: "Ballari",        lat: 15.15, lon: 76.92, elevation: 450 },
  { id: "bengaluru_u",   name: "Bengaluru Urban", lat: 12.97, lon: 77.59, elevation: 920 },
  { id: "bengaluru_r",   name: "Bengaluru Rural", lat: 13.22, lon: 77.50, elevation: 850 },
  { id: "belagavi",      name: "Belagavi",        lat: 15.85, lon: 74.50, elevation: 751 },
  { id: "bidar",         name: "Bidar",           lat: 17.91, lon: 77.52, elevation: 665 },
  { id: "chamarajanagar",name: "Chamarajanagar",  lat: 11.92, lon: 77.17, elevation: 790 },
  { id: "chikkaballapur",name: "Chikkaballapur",  lat: 13.43, lon: 77.72, elevation: 820 },
  { id: "chikkamagaluru",name: "Chikkamagaluru",  lat: 13.32, lon: 75.77, elevation: 1090 },
  { id: "chitradurga",   name: "Chitradurga",     lat: 14.23, lon: 76.40, elevation: 714 },
  { id: "dakshina_kannada", name: "Dakshina Kannada", lat: 12.87, lon: 75.24, elevation: 110 },
  { id: "davanagere",    name: "Davanagere",      lat: 14.46, lon: 75.92, elevation: 597 },
  { id: "dharwad",       name: "Dharwad",         lat: 15.46, lon: 75.01, elevation: 748 },
  { id: "gadag",         name: "Gadag",           lat: 15.41, lon: 75.62, elevation: 617 },
  { id: "hassan",        name: "Hassan",           lat: 13.00, lon: 76.10, elevation: 985 },
  { id: "haveri",        name: "Haveri",           lat: 14.79, lon: 75.40, elevation: 580 },
  { id: "kalaburagi",    name: "Kalaburagi",       lat: 17.33, lon: 76.82, elevation: 449 },
  { id: "kodagu",        name: "Kodagu",           lat: 12.34, lon: 75.74, elevation: 1090 },
  { id: "kolar",         name: "Kolar",            lat: 13.14, lon: 78.13, elevation: 915 },
  { id: "koppal",        name: "Koppal",           lat: 15.35, lon: 76.15, elevation: 503 },
  { id: "mandya",        name: "Mandya",           lat: 12.52, lon: 76.90, elevation: 760 },
  { id: "mysuru",        name: "Mysuru",           lat: 12.30, lon: 76.65, elevation: 763 },
  { id: "raichur",       name: "Raichur",          lat: 16.20, lon: 77.36, elevation: 407 },
  { id: "ramanagara",    name: "Ramanagara",       lat: 12.72, lon: 77.28, elevation: 830 },
  { id: "shivamogga",    name: "Shivamogga",       lat: 13.93, lon: 75.57, elevation: 575 },
  { id: "tumakuru",      name: "Tumakuru",         lat: 13.34, lon: 77.10, elevation: 816 },
  { id: "udupi",         name: "Udupi",            lat: 13.34, lon: 74.74, elevation: 12  },
  { id: "uttara_kannada",name: "Uttara Kannada",   lat: 14.80, lon: 74.68, elevation: 220 },
  { id: "vijayapura",    name: "Vijayapura",       lat: 16.83, lon: 75.72, elevation: 594 },
  { id: "yadgir",        name: "Yadgir",           lat: 16.77, lon: 77.13, elevation: 434 },
  { id: "vijayanagara",  name: "Vijayanagara",     lat: 15.03, lon: 76.40, elevation: 480 },
];

// Typical seasonal weather per district (for demo predictions)
export const DISTRICT_WEATHER_DEFAULTS = {
  avg_temp: 28, min_temp: 20, max_temp: 36,
  wind_speed: 8, air_pressure: 1005, rainfall: 18,
};
