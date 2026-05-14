import { useState } from "react";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import AnalyticsPage from "./pages/AnalyticsPage";
import HeatmapPage from "./pages/HeatmapPage";
import HistoryPage from "./pages/HistoryPage";
import { usePredictionHistory } from "./hooks/usePredictionHistory";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const { history, chartSeries, addEntry, clearHistory } = usePredictionHistory();

  return (
    <div className="app">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="app-main">
        {activeTab === "dashboard" && (
          <Dashboard onResult={addEntry} />
        )}
        {activeTab === "charts" && (
          <AnalyticsPage chartSeries={chartSeries} history={history} />
        )}
        {activeTab === "heatmap" && (
          <HeatmapPage />
        )}
        {activeTab === "history" && (
          <HistoryPage history={history} onClear={clearHistory} />
        )}
      </main>

      <footer className="dashboard-footer">
        <span>Karnataka Weather Intelligence System</span>
        <span className="footer-sep">·</span>
        <span>Random Forest ML · FastAPI Backend</span>
        <span className="footer-sep">·</span>
        <span>Phases 1–4 Complete</span>
      </footer>
    </div>
  );
}
