export default function Navbar({ activeTab, onTabChange }) {
  const tabs = [
    { id: "dashboard", label: "Dashboard",   icon: "⚡" },
    { id: "charts",    label: "Analytics",   icon: "📈" },
    { id: "heatmap",   label: "Heatmap",     icon: "🗺️" },
    { id: "history",   label: "History",     icon: "📋" },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <div className="navbar-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M13 2L4.5 13.5H11L10 22L19.5 10.5H13L13 2Z"
                fill="url(#bolt)" stroke="#38bdf8" strokeWidth="1" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="bolt" x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#38bdf8"/>
                  <stop offset="1" stopColor="#6366f1"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="navbar-titles">
            <h1 className="navbar-title">Hailstorm Prediction System</h1>
            <p className="navbar-subtitle">Karnataka Weather Intelligence · AI Risk Dashboard</p>
          </div>
        </div>

        <div className="navbar-tabs">
          {tabs.map(t => (
            <button
              key={t.id}
              className={"nav-tab" + (activeTab === t.id ? " nav-tab--active" : "")}
              onClick={() => onTabChange(t.id)}
            >
              <span className="nav-tab-icon">{t.icon}</span>
              <span className="nav-tab-label">{t.label}</span>
            </button>
          ))}
        </div>

        <div className="navbar-status">
          <span className="live-dot" />
          <span className="live-label">LIVE</span>
        </div>
      </div>
    </nav>
  );
}
