import { useState } from "react";
import UDMExplorer from "../src/pages/UDMExplorer";
import TwinDashboard from "../src/components/TwinDashboard";
import AdminDashboard from "../src/pages/AdminDashboard";
import UdmAdmin from "../src/pages/UdmAdmin";
import OrchestrationAdmin from "../src/pages/OrchestrationAdmin";
import KpiDashboardPage from "../src/pages/KpiDashboardPage";
import AutomationAdmin from "../src/pages/AutomationAdmin";

const NAV_ITEMS = [
  { id: "kpi", label: "KPI Dashboard" },
  { id: "dashboard", label: "Twin Dashboard" },
  { id: "admin", label: "Admin Console" },
  { id: "automation", label: "Automation" },
  { id: "orchestration", label: "Orchestration" },
  { id: "udm", label: "UDM Explorer" },
  { id: "udm-admin", label: "UDM Admin" },
];

export default function Home() {
  const [activeView, setActiveView] = useState("dashboard");

  return (
    <main style={{ padding: "1.5rem 2rem", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
        <h1 style={{ margin: 0, fontSize: "1.5rem" }}>Syntrix</h1>
        <nav style={{ display: "flex", gap: "0.25rem" }}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              style={{
                padding: "6px 16px",
                fontSize: "0.85rem",
                fontWeight: activeView === item.id ? "bold" : "normal",
                background: activeView === item.id ? "#3b82f6" : "#f3f4f6",
                color: activeView === item.id ? "#fff" : "#333",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {activeView === "kpi" && (
        <section>
          <KpiDashboardPage />
        </section>
      )}

      {activeView === "dashboard" && (
        <section>
          <h2>Twin Engine Dashboard</h2>
          <TwinDashboard />
        </section>
      )}

      {activeView === "admin" && (
        <section>
          <h2>Admin Console</h2>
          <AdminDashboard />
        </section>
      )}

      {activeView === "udm" && (
        <section>
          <h2>UDM Explorer</h2>
          <UDMExplorer />
        </section>
      )}

      {activeView === "automation" && (
        <section>
          <h2>Automation Rules</h2>
          <AutomationAdmin />
        </section>
      )}

      {activeView === "orchestration" && (
        <section>
          <h2>Twin Orchestration</h2>
          <OrchestrationAdmin />
        </section>
      )}

      {activeView === "udm-admin" && (
        <section>
          <h2>UDM Admin</h2>
          <UdmAdmin />
        </section>
      )}
    </main>
  );
}
