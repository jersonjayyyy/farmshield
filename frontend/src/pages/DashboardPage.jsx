import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { dashboardAPI, seedAPI } from "../services/api";
import {
  TreePine,
  Sprout,
  ShieldAlert,
  Droplets,
  Thermometer,
  Wind,
  CloudRain,
  Leaf,
  Database,
} from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await dashboardAPI.summary();
      setData(res.data);
    } catch (err) {
      console.error("Dashboard fetch failed:", err);
      console.error("Dashboard response:", err.response);

      if (err.response?.status === 401) {
        setError("Unauthorized. Please log in again.");
      } else {
        setError("Failed to load dashboard data.");
      }

      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleSeed = async () => {
    setSeeding(true);

    try {
      await seedAPI.seed();
      await fetchDashboard();
    } catch (err) {
      console.error("Seed failed:", err);
      setError("Failed to load demo data.");
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-spinner">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="card">
          <h2 style={{ marginBottom: "10px" }}>Dashboard Error</h2>
          <p style={{ color: "var(--text-soft)" }}>{error}</p>

          <div style={{ marginTop: "16px", display: "flex", gap: "10px" }}>
            <button className="btn btn-primary" onClick={fetchDashboard}>
              Retry
            </button>

            {error.toLowerCase().includes("log in") && (
              <button className="btn btn-secondary" onClick={() => navigate("/")}>
                Go to Login
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page-container">
        <div className="card">
          <h2 style={{ marginBottom: "10px" }}>No Dashboard Data</h2>
          <p style={{ color: "var(--text-soft)" }}>
            No data was returned from the server.
          </p>
        </div>
      </div>
    );
  }

  const isEmpty = data.total_farms === 0;
  const reading = data.latest_reading;

  return (
    <div className="page-container">
      <div
        className="page-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "16px",
        }}
      >
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your farm conditions and alerts</p>
        </div>

        {isEmpty && (
          <button
            className="btn btn-primary"
            onClick={handleSeed}
            disabled={seeding}
          >
            <Database size={16} />
            {seeding ? "Generating..." : "Load Demo Data"}
          </button>
        )}
      </div>

      {isEmpty ? (
        <div className="card">
          <div className="empty-state">
            <Sprout size={48} />
            <h3>Welcome to FarmShield AI</h3>
            <p>
              You don't have any farms yet. Click "Load Demo Data" above to
              populate sample farm data, or go to My Farms to add your first farm.
            </p>
            <button
              className="btn btn-primary"
              onClick={() => navigate("/farms")}
            >
              <TreePine size={16} /> Add Your First Farm
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid-4" style={{ marginBottom: 24 }}>
            <div className="card">
              <div className="stat-card">
                <div className="stat-icon green">
                  <TreePine size={22} />
                </div>
                <div className="stat-content">
                  <h3>{data.total_farms}</h3>
                  <p>Active Farms</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="stat-card">
                <div className="stat-icon green">
                  <Sprout size={22} />
                </div>
                <div className="stat-content">
                  <h3>{data.total_crops}</h3>
                  <p>Growing Crops</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="stat-card">
                <div className="stat-icon red">
                  <ShieldAlert size={22} />
                </div>
                <div className="stat-content">
                  <h3>{data.active_alerts}</h3>
                  <p>Active Alerts</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="stat-card">
                <div className="stat-icon blue">
                  <Droplets size={22} />
                </div>
                <div className="stat-content">
                  <h3>{data.pending_irrigations}</h3>
                  <p>Pending Irrigation</p>
                </div>
              </div>
            </div>
          </div>

          {reading && (
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="card-header">
                <h2>Latest Environmental Reading</h2>
                <span
                  style={{
                    fontSize: "0.82rem",
                    color: "var(--text-muted)",
                  }}
                >
                  {reading.farm_name} —{" "}
                  {new Date(reading.recorded_at).toLocaleString("en-PH")}
                </span>
              </div>

              <div className="sensor-grid">
                <SensorTile
                  icon={<Droplets size={18} />}
                  label="Soil Moisture"
                  value={reading.soil_moisture?.toFixed(1) ?? "--"}
                  unit="%"
                />
                <SensorTile
                  icon={<Thermometer size={18} />}
                  label="Soil Temp"
                  value={reading.soil_temperature?.toFixed(1) ?? "--"}
                  unit="°C"
                />
                <SensorTile
                  icon={<Leaf size={18} />}
                  label="Soil pH"
                  value={reading.soil_ph?.toFixed(1) ?? "--"}
                  unit=""
                />
                <SensorTile
                  icon={<Thermometer size={18} />}
                  label="Air Temp"
                  value={reading.air_temperature?.toFixed(1) ?? "--"}
                  unit="°C"
                />
                <SensorTile
                  icon={<Wind size={18} />}
                  label="Humidity"
                  value={reading.humidity?.toFixed(1) ?? "--"}
                  unit="%"
                />
                <SensorTile
                  icon={<CloudRain size={18} />}
                  label="Leaf Wetness"
                  value={reading.leaf_wetness?.toFixed(1) ?? "--"}
                  unit="%"
                />
              </div>
            </div>
          )}

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <h2>Recent Disease Alerts</h2>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => navigate("/alerts")}
                >
                  View All
                </button>
              </div>

              {data.recent_alerts?.length > 0 ? (
                data.recent_alerts.map((alert) => (
                  <div key={alert.id} className="alert-item">
                    <div className={`alert-dot ${alert.risk_level}`} />
                    <div className="alert-content">
                      <h4>{alert.disease_name}</h4>
                      <p
                        style={{
                          WebkitLineClamp: 2,
                          display: "-webkit-box",
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {alert.description}
                      </p>
                      <div className="alert-meta">
                        <span className={`badge badge-${alert.risk_level}`}>
                          {alert.risk_level}
                        </span>
                        <span>{alert.farm_name}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p
                  style={{
                    color: "var(--text-muted)",
                    fontSize: "0.9rem",
                    textAlign: "center",
                    padding: 20,
                  }}
                >
                  No active alerts — your farms are healthy!
                </p>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <h2>Irrigation Recommendations</h2>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => navigate("/irrigation")}
                >
                  View All
                </button>
              </div>

              {data.recent_irrigations?.length > 0 ? (
                data.recent_irrigations.map((rec) => (
                  <div key={rec.id} className="alert-item">
                    <div className={`alert-dot ${rec.urgency}`} />
                    <div className="alert-content">
                      <h4>{rec.recommended_time}</h4>
                      <p
                        style={{
                          WebkitLineClamp: 2,
                          display: "-webkit-box",
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {rec.reason}
                      </p>
                      <div className="alert-meta">
                        <span className={`badge badge-${rec.urgency}`}>
                          {rec.urgency}
                        </span>
                        <span>
                          {rec.water_amount_liters?.toLocaleString() ?? "--"}L/ha
                        </span>
                        <span className={`badge badge-${rec.status}`}>
                          {rec.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p
                  style={{
                    color: "var(--text-muted)",
                    fontSize: "0.9rem",
                    textAlign: "center",
                    padding: 20,
                  }}
                >
                  No pending irrigation recommendations.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function SensorTile({ icon, label, value, unit }) {
  return (
    <div className="sensor-item">
      <div
        className="label"
        style={{ display: "flex", alignItems: "center", gap: 6 }}
      >
        <span style={{ color: "var(--green-600)" }}>{icon}</span>
        {label}
      </div>
      <div className="value">
        {value}
        <span className="unit">{unit}</span>
      </div>
    </div>
  );
}