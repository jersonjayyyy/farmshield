import { useState, useEffect } from "react";
import { sensorAPI, farmAPI } from "../services/api";
import {
  Thermometer, Plus, Droplets, Wind, Leaf, CloudRain,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";

export default function SensorsPage() {
  const [readings, setReadings] = useState([]);
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    farm: "", soil_moisture: "50", soil_temperature: "28",
    soil_ph: "6.5", air_temperature: "32", humidity: "70",
    leaf_wetness: "40", rainfall_mm: "0", wind_speed_kmh: "5",
  });

  const fetchData = async () => {
    try {
      const [s, f] = await Promise.all([sensorAPI.list(), farmAPI.list()]);
      setReadings(s.data.results || s.data);
      setFarms(f.data.results || f.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await sensorAPI.create({
        ...form,
        soil_moisture: parseFloat(form.soil_moisture),
        soil_temperature: parseFloat(form.soil_temperature),
        soil_ph: parseFloat(form.soil_ph),
        air_temperature: parseFloat(form.air_temperature),
        humidity: parseFloat(form.humidity),
        leaf_wetness: parseFloat(form.leaf_wetness),
        rainfall_mm: parseFloat(form.rainfall_mm),
        wind_speed_kmh: parseFloat(form.wind_speed_kmh),
      });
      setShowModal(false);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  if (loading) return <div className="page-container"><div className="loading-spinner"><div className="spinner" /></div></div>;

  // Chart data: last 10 readings reversed to chronological
  const chartData = [...readings].slice(0, 10).reverse().map((r) => ({
    time: new Date(r.recorded_at).toLocaleString("en-PH", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
    moisture: r.soil_moisture,
    airTemp: r.air_temperature,
    humidity: r.humidity,
  }));

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>Sensor Data</h1>
          <p>Environmental and soil readings from your farms</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setForm({ ...form, farm: farms[0]?.id || "" }); setShowModal(true); }} disabled={farms.length === 0}>
          <Plus size={16} /> Add Reading
        </button>
      </div>

      {chartData.length > 1 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header"><h2>Trends (Last 10 Readings)</h2></div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="time" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="moisture" name="Soil Moisture %" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="airTemp" name="Air Temp °C" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="humidity" name="Humidity %" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {readings.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Thermometer size={48} />
            <h3>No sensor readings</h3>
            <p>Add environmental readings to start monitoring conditions.</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-header"><h2>All Readings</h2></div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date/Time</th>
                  <th>Farm</th>
                  <th>Soil Moisture</th>
                  <th>Soil Temp</th>
                  <th>pH</th>
                  <th>Air Temp</th>
                  <th>Humidity</th>
                  <th>Leaf Wetness</th>
                </tr>
              </thead>
              <tbody>
                {readings.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.82rem" }}>
                      {new Date(r.recorded_at).toLocaleString("en-PH")}
                    </td>
                    <td>{r.farm_name}</td>
                    <td><strong>{r.soil_moisture?.toFixed(1)}%</strong></td>
                    <td>{r.soil_temperature?.toFixed(1)}°C</td>
                    <td>{r.soil_ph?.toFixed(1)}</td>
                    <td>{r.air_temperature?.toFixed(1)}°C</td>
                    <td>{r.humidity?.toFixed(1)}%</td>
                    <td>{r.leaf_wetness?.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Sensor Reading</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Farm</label>
                <select className="form-input" value={form.farm} onChange={set("farm")} required>
                  <option value="">Select farm...</option>
                  {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Soil Moisture (%)</label>
                  <input className="form-input" type="number" step="0.1" min="0" max="100" value={form.soil_moisture} onChange={set("soil_moisture")} required />
                </div>
                <div className="form-group">
                  <label>Soil Temperature (°C)</label>
                  <input className="form-input" type="number" step="0.1" min="-10" max="60" value={form.soil_temperature} onChange={set("soil_temperature")} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Soil pH (0-14)</label>
                  <input className="form-input" type="number" step="0.1" min="0" max="14" value={form.soil_ph} onChange={set("soil_ph")} required />
                </div>
                <div className="form-group">
                  <label>Air Temperature (°C)</label>
                  <input className="form-input" type="number" step="0.1" min="-10" max="60" value={form.air_temperature} onChange={set("air_temperature")} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Humidity (%)</label>
                  <input className="form-input" type="number" step="0.1" min="0" max="100" value={form.humidity} onChange={set("humidity")} required />
                </div>
                <div className="form-group">
                  <label>Leaf Wetness (%)</label>
                  <input className="form-input" type="number" step="0.1" min="0" max="100" value={form.leaf_wetness} onChange={set("leaf_wetness")} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Rainfall (mm)</label>
                  <input className="form-input" type="number" step="0.1" min="0" value={form.rainfall_mm} onChange={set("rainfall_mm")} />
                </div>
                <div className="form-group">
                  <label>Wind Speed (km/h)</label>
                  <input className="form-input" type="number" step="0.1" min="0" value={form.wind_speed_kmh} onChange={set("wind_speed_kmh")} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Reading</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
