import { useState } from "react";

const FIELDS = [
  { key: "avg_temp",    label: "Average Temperature", unit: "°C",   placeholder: "28",    icon: "🌡️", min: -50,  max: 60 },
  { key: "min_temp",    label: "Minimum Temperature",  unit: "°C",   placeholder: "20",    icon: "❄️",  min: -50,  max: 60 },
  { key: "max_temp",    label: "Maximum Temperature",  unit: "°C",   placeholder: "36",    icon: "🔥",  min: -50,  max: 60 },
  { key: "wind_speed",  label: "Wind Speed",           unit: "km/h", placeholder: "8",     icon: "💨",  min: 0,    max: 300 },
  { key: "air_pressure",label: "Air Pressure",         unit: "hPa",  placeholder: "1005",  icon: "📊",  min: 870,  max: 1084 },
  { key: "elevation",   label: "Elevation",            unit: "m",    placeholder: "450",   icon: "⛰️",  min: -500, max: 8900 },
  { key: "latitude",    label: "Latitude",             unit: "°",    placeholder: "15.1",  icon: "🌐",  min: -90,  max: 90 },
  { key: "longitude",   label: "Longitude",            unit: "°",    placeholder: "76.9",  icon: "🌐",  min: -180, max: 180 },
  { key: "rainfall",    label: "Rainfall",             unit: "mm",   placeholder: "22",    icon: "🌧️",  min: 0,    max: 500 },
];

const DEFAULTS = {
  avg_temp: "", min_temp: "", max_temp: "",
  wind_speed: "", air_pressure: "", elevation: "",
  latitude: "", longitude: "", rainfall: "",
};

export default function WeatherForm({ onPredict, loading }) {
  const [form, setForm] = useState(DEFAULTS);
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: false }));
  }

  function validate() {
    const newErrors = {};
    FIELDS.forEach(({ key }) => {
      if (form[key] === "" || isNaN(Number(form[key]))) {
        newErrors[key] = true;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (validate()) onPredict(form);
  }

  function handleReset() {
    setForm(DEFAULTS);
    setErrors({});
  }

  return (
    <form className="weather-form" onSubmit={handleSubmit} noValidate>
      <div className="form-header">
        <h2 className="form-title">
          <span className="form-title-icon">📡</span>
          Weather Parameters
        </h2>
        <p className="form-subtitle">Enter current atmospheric conditions</p>
      </div>

      <div className="fields-grid">
        {FIELDS.map(({ key, label, unit, placeholder, icon }) => (
          <div key={key} className={`field-group ${errors[key] ? "field-error" : ""}`}>
            <label className="field-label" htmlFor={key}>
              <span className="field-icon">{icon}</span>
              {label}
            </label>
            <div className="field-input-wrap">
              <input
                id={key}
                name={key}
                type="number"
                step="any"
                value={form[key]}
                placeholder={placeholder}
                onChange={handleChange}
                className="field-input"
                disabled={loading}
                aria-invalid={!!errors[key]}
              />
              <span className="field-unit">{unit}</span>
            </div>
            {errors[key] && (
              <span className="field-error-msg">Required — enter a valid number</span>
            )}
          </div>
        ))}
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn-reset"
          onClick={handleReset}
          disabled={loading}
        >
          Reset
        </button>
        <button
          type="submit"
          className="btn-predict"
          disabled={loading}
          id="predict-button"
        >
          {loading ? (
            <>
              <span className="spinner" />
              Analyzing...
            </>
          ) : (
            <>
              <svg className="btn-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13 2L4.5 13.5H11L10 22L19.5 10.5H13L13 2Z" />
              </svg>
              Predict Hailstorm Risk
            </>
          )}
        </button>
      </div>
    </form>
  );
}
