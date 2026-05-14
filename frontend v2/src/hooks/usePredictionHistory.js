import { useState, useCallback } from "react";

const MAX_HISTORY = 50;

export function usePredictionHistory() {
  const [history, setHistory] = useState([]);

  const addEntry = useCallback((formData, result) => {
    const entry = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      input: { ...formData },
      output: { ...result },
    };
    setHistory(prev => [entry, ...prev].slice(0, MAX_HISTORY));
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  // Derived series for charting
  const chartSeries = history
    .slice(0, 20)
    .reverse()
    .map((e, i) => ({
      index: i + 1,
      probability: e.output.probability,
      rainfall: Number(e.input.rainfall),
      wind_speed: Number(e.input.wind_speed),
      air_pressure: Number(e.input.air_pressure),
      risk: e.output.risk,
      time: new Date(e.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }));

  return { history, chartSeries, addEntry, clearHistory };
}
