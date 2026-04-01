import { useState, useEffect } from "react";
import { cropAPI, farmAPI } from "../services/api";
import { Sprout, Plus, Edit2, Trash2 } from "lucide-react";

const CROP_TYPES = [
  "rice", "corn", "coconut", "banana", "sugarcane",
  "mango", "eggplant", "tomato", "onion", "cabbage", "other",
];

const GROWTH_STAGES = [
  "seedling", "vegetative", "reproductive", "maturity", "harvested",
];

export default function CropsPage() {
  const [crops, setCrops] = useState([]);
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    farm: "", crop_type: "rice", variety: "", growth_stage: "seedling",
    planting_date: "", expected_harvest_date: "", notes: "",
  });

  const fetchData = async () => {
    try {
      const [c, f] = await Promise.all([cropAPI.list(), farmAPI.list()]);
      setCrops(c.data.results || c.data);
      setFarms(f.data.results || f.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ farm: farms[0]?.id || "", crop_type: "rice", variety: "", growth_stage: "seedling", planting_date: new Date().toISOString().slice(0, 10), expected_harvest_date: "", notes: "" });
    setShowModal(true);
  };

  const openEdit = (crop) => {
    setEditing(crop);
    setForm({
      farm: crop.farm, crop_type: crop.crop_type, variety: crop.variety,
      growth_stage: crop.growth_stage, planting_date: crop.planting_date,
      expected_harvest_date: crop.expected_harvest_date || "", notes: crop.notes,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.expected_harvest_date) delete payload.expected_harvest_date;
      if (editing) await cropAPI.update(editing.id, payload);
      else await cropAPI.create(payload);
      setShowModal(false);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this crop record?")) return;
    await cropAPI.delete(id);
    fetchData();
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  if (loading) return <div className="page-container"><div className="loading-spinner"><div className="spinner" /></div></div>;

  const stageColor = (stage) => {
    const map = { seedling: "badge-pending", vegetative: "badge-low", reproductive: "badge-medium", maturity: "badge-applied", harvested: "badge-skipped" };
    return map[stage] || "";
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>Crop Monitoring</h1>
          <p>Track your planted crops and growth stages</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} disabled={farms.length === 0}>
          <Plus size={16} /> Add Crop
        </button>
      </div>

      {crops.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Sprout size={48} />
            <h3>No crops recorded</h3>
            <p>Start tracking crops by adding your first planting record.</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Crop</th>
                  <th>Variety</th>
                  <th>Farm</th>
                  <th>Stage</th>
                  <th>Planted</th>
                  <th>Harvest (Est.)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {crops.map((crop) => (
                  <tr key={crop.id}>
                    <td style={{ fontWeight: 600, textTransform: "capitalize" }}>{crop.crop_type_display || crop.crop_type}</td>
                    <td>{crop.variety || "—"}</td>
                    <td>{crop.farm_name}</td>
                    <td><span className={`badge ${stageColor(crop.growth_stage)}`}>{crop.growth_stage_display || crop.growth_stage}</span></td>
                    <td>{crop.planting_date}</td>
                    <td>{crop.expected_harvest_date || "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-sm btn-secondary" onClick={() => openEdit(crop)}><Edit2 size={13} /></button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(crop.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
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
            <h2>{editing ? "Edit Crop" : "Add New Crop"}</h2>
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
                  <label>Crop Type</label>
                  <select className="form-input" value={form.crop_type} onChange={set("crop_type")}>
                    {CROP_TYPES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Variety (optional)</label>
                  <input className="form-input" placeholder="e.g. NSIC Rc222" value={form.variety} onChange={set("variety")} />
                </div>
              </div>
              <div className="form-group">
                <label>Growth Stage</label>
                <select className="form-input" value={form.growth_stage} onChange={set("growth_stage")}>
                  {GROWTH_STAGES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Planting Date</label>
                  <input className="form-input" type="date" value={form.planting_date} onChange={set("planting_date")} required />
                </div>
                <div className="form-group">
                  <label>Expected Harvest</label>
                  <input className="form-input" type="date" value={form.expected_harvest_date} onChange={set("expected_harvest_date")} />
                </div>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea className="form-input" rows={3} placeholder="Additional notes..." value={form.notes} onChange={set("notes")} style={{ resize: "vertical" }} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? "Save" : "Add Crop"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
