import { useState } from "react";
import WeatherForm from "../components/WeatherForm";
import PredictionCard from "../components/PredictionCard";
import RiskMeter from "../components/RiskMeter";
import WeatherAnalysis from "../components/WeatherAnalysis";
import AIInsights from "../components/AIInsights";
import ProbabilityGauge from "../components/ProbabilityGauge";
import { predictHailstorm } from "../services/api";

export default function Dashboard({ onResult }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handlePredict(formData) {
    setLoading(true);
    setError(null);
    try {
      const data = await predictHailstorm(formData);
      setResult(data);
      if (onResult) onResult(formData, data);
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        "Failed to connect to the backend. Make sure the API is running on http://localhost:8000";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dashboard-content">
      {error && (
        <div className="error-banner" role="alert">
          <span className="error-icon">⚠️</span>
          <span>{error}</span>
          <button className="error-close" onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <div className="dashboard-grid">
        <section className="panel panel-form">
          <WeatherForm onPredict={handlePredict} loading={loading} />
        </section>

        <section className="panel panel-results">
          <div className="results-stack">
            <div className="results-top-row">
              <PredictionCard result={result} />
              <ProbabilityGauge result={result} />
            </div>
            <RiskMeter probability={result?.probability ?? null} />
            <WeatherAnalysis analyses={result?.analyses ?? null} />
            <AIInsights result={result} />
          </div>
        </section>
      </div>
    </div>
  );
}
