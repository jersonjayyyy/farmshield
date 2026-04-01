import { useState, useEffect } from "react";
import { farmAPI } from "../services/api";
import { TreePine, Plus, MapPin, Ruler, Edit2, Trash2 } from "lucide-react";

const SOIL_TYPES = [
  { value: "clay", label: "Clay" },
  { value: "sandy", label: "Sandy" },
  { value: "loam", label: "Loam" },
  { value: "silt", label: "Silt" },
  { value: "peat", label: "Peat" },
  { value: "chalky", label: "Chalky" },
];

export default function FarmsPage() {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", location: "", area_hectares: "1.00", soil_type: "loam" });

  const fetchFarms = async () => {
    try {
      const res = await farmAPI.list();
      setFarms(res.data.results || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFarms(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", location: "", area_hectares: "1.00", soil_type: "loam" });
    setShowModal(true);
  };

  const openEdit = (farm) => {
    setEditing(farm);
    setForm({ name: farm.name, location: farm.location, area_hectares: String(farm.area_hectares), soil_type: farm.soil_type });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await farmAPI.update(editing.id, form);
      } else {
        await farmAPI.create(form);
      }
      setShowModal(false);
      fetchFarms();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this farm and all its data?")) return;
    try {
      await farmAPI.delete(id);
      fetchFarms();
    } catch (err) {
      console.error(err);
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  if (loading) return <div className="page-container"><div className="loading-spinner"><div className="spinner" /></div></div>;

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>My Farms</h1>
          <p>Manage your registered farms</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add Farm
        </button>
      </div>

      {farms.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <TreePine size={48} />
            <h3>No farms yet</h3>
            <p>Add your first farm to start monitoring conditions.</p>
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Add Farm
            </button>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {farms.map((farm) => (
            <div key={farm.id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div className="stat-icon green"><TreePine size={20} /></div>
                  <div>
                    <h3 style={{ fontSize: "1.05rem", fontWeight: 600 }}>{farm.name}</h3>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: 2 }}>
                      <MapPin size={12} /> {farm.location}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 20, marginBottom: 16, fontSize: "0.85rem" }}>
                <div>
                  <span style={{ color: "var(--text-muted)" }}>Area:</span>{" "}
                  <strong>{farm.area_hectares} ha</strong>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)" }}>Soil:</span>{" "}
                  <strong style={{ textTransform: "capitalize" }}>{farm.soil_type}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)" }}>Crops:</span>{" "}
                  <strong>{farm.crop_count}</strong>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-sm btn-secondary" onClick={() => openEdit(farm)}>
                  <Edit2 size={14} /> Edit
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(farm.id)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editing ? "Edit Farm" : "Add New Farm"}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Farm Name</label>
                <input className="form-input" placeholder="e.g. Riverside Farm" value={form.name} onChange={set("name")} required />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input className="form-input" placeholder="Barangay, Municipality, Province" value={form.location} onChange={set("location")} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Area (hectares)</label>
                  <input className="form-input" type="number" step="0.01" min="0.01" value={form.area_hectares} onChange={set("area_hectares")} required />
                </div>
                <div className="form-group">
                  <label>Soil Type</label>
                  <select className="form-input" value={form.soil_type} onChange={set("soil_type")}>
                    {SOIL_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? "Save Changes" : "Add Farm"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
