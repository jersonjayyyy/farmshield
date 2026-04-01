import { useState, useEffect } from "react";
import { irrigationAPI } from "../services/api";
import { Droplets, CheckCircle, XCircle } from "lucide-react";

export default function IrrigationPage() {
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await irrigationAPI.list();
      setRecs(res.data.results || res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const markApplied = async (id) => {
    await irrigationAPI.markApplied(id);
    fetchData();
  };

  const markSkipped = async (id) => {
    await irrigationAPI.markSkipped(id);
    fetchData();
  };

  if (loading) return <div className="page-container"><div className="loading-spinner"><div className="spinner" /></div></div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Irrigation Recommendations</h1>
        <p>Smart watering suggestions based on soil and weather conditions</p>
      </div>

      {recs.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Droplets size={48} />
            <h3>No recommendations</h3>
            <p>Irrigation recommendations will appear here when sensor data is analyzed.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {recs.map((rec) => (
            <div key={rec.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: "flex", gap: 16 }}>
                <div
                  style={{
                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: rec.urgency === "high" ? "#dbeafe" : rec.urgency === "medium" ? "var(--amber-100)" : "var(--green-100)",
                    color: rec.urgency === "high" ? "#2563eb" : rec.urgency === "medium" ? "var(--amber-700)" : "var(--green-700)",
                  }}
                >
                  <Droplets size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                    <h3 style={{ fontSize: "1.02rem", fontWeight: 600 }}>
                      {rec.recommended_time}
                    </h3>
                    <span className={`badge badge-${rec.status}`}>{rec.status}</span>
                  </div>

                  <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 10 }}>
                    <span className={`badge badge-${rec.urgency}`}>{rec.urgency} urgency</span>
                    <span>{rec.farm_name}</span>
                    <span>• {new Date(rec.created_at).toLocaleString("en-PH")}</span>
                  </div>

                  <div style={{
                    display: "inline-flex", alignItems: "center", gap: 8,
                    padding: "8px 14px", borderRadius: 8,
                    background: "#eff6ff", border: "1px solid #bfdbfe",
                    marginBottom: 12, fontFamily: "var(--font-mono)", fontSize: "0.95rem",
                  }}>
                    <Droplets size={16} style={{ color: "#2563eb" }} />
                    <strong>{rec.water_amount_liters?.toLocaleString()}</strong>
                    <span style={{ color: "var(--text-secondary)", fontSize: "0.82rem" }}>liters/hectare</span>
                  </div>

                  <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 12 }}>
                    {rec.reason}
                  </p>

                  {rec.status === "pending" && (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn btn-sm btn-primary" onClick={() => markApplied(rec.id)}>
                        <CheckCircle size={14} /> Mark as Applied
                      </button>
                      <button className="btn btn-sm btn-secondary" onClick={() => markSkipped(rec.id)}>
                        <XCircle size={14} /> Skip
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
