import { useState, useEffect } from "react";
import { alertAPI } from "../services/api";
import { ShieldAlert, CheckCircle, Trash2, Filter } from "lucide-react";
import bgImage from "../img/farmBG.png";
export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  const fetchAlerts = async () => {
    try {
      const params = {};
      if (filter) params.risk_level = filter;
      const res = await alertAPI.list(params);
      setAlerts(res.data.results || res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAlerts(); }, [filter]);

  const handleAcknowledge = async (id) => {
    await alertAPI.acknowledge(id);
    fetchAlerts();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this alert?")) return;
    await alertAPI.delete(id);
    fetchAlerts();
  };

  if (loading) return <div className="page-container"><div className="loading-spinner"><div className="spinner" /></div></div>;

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>Disease Alerts</h1>
          <p>Disease risk warnings for your farms</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Filter size={16} style={{ color: "var(--text-muted)" }} />
          <select className="form-input" style={{ width: "auto", minWidth: 140 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All Levels</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <ShieldAlert size={48} />
            <h3>No alerts</h3>
            <p>
              {filter
                ? `No ${filter}-level alerts found. Try a different filter.`
                : "Your farms are looking healthy! Alerts will appear here when risk conditions are detected."}
            </p>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {alerts.map((alert) => (
            <div key={alert.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: "flex", gap: 16 }}>
                <div
                  style={{
                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: alert.risk_level === "high" ? "#fee2e2" : alert.risk_level === "medium" ? "var(--amber-100)" : "var(--green-100)",
                    color: alert.risk_level === "high" ? "#dc2626" : alert.risk_level === "medium" ? "var(--amber-700)" : "var(--green-700)",
                  }}
                >
                  <ShieldAlert size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                    <div>
                      <h3 style={{ fontSize: "1.02rem", fontWeight: 600, marginBottom: 2 }}>
                        {alert.disease_name}
                      </h3>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: "0.82rem", color: "var(--text-muted)" }}>
                        <span className={`badge badge-${alert.risk_level}`}>{alert.risk_level}</span>
                        <span>{alert.farm_name}</span>
                        {alert.crop_name && <span>• {alert.crop_name}</span>}
                        <span>• {new Date(alert.created_at).toLocaleString("en-PH")}</span>
                      </div>
                    </div>
                    {alert.is_acknowledged && (
                      <span className="badge badge-applied" style={{ flexShrink: 0 }}>
                        <CheckCircle size={12} /> Acknowledged
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6, margin: "10px 0" }}>
                    {alert.description}
                  </p>

                  {alert.recommendation && (
                    <div style={{
                      padding: "12px 14px", borderRadius: 8,
                      background: "var(--green-50)", border: "1px solid var(--green-200)",
                      fontSize: "0.87rem", color: "var(--green-900)",
                      marginBottom: 12, lineHeight: 1.6,
                    }}>
                      <strong style={{ fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                        Recommendation:
                      </strong>
                      <br />
                      {alert.recommendation}
                    </div>
                  )}

                  <div style={{ display: "flex", gap: 8 }}>
                    {!alert.is_acknowledged && (
                      <button className="btn btn-sm btn-primary" onClick={() => handleAcknowledge(alert.id)}>
                        <CheckCircle size={14} /> Acknowledge
                      </button>
                    )}
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(alert.id)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
