import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Leaf } from "lucide-react";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    password: "",
    password_confirm: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.password_confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      const data = err.response?.data;
      if (data) {
        const msgs = Object.values(data).flat().join(" ");
        setError(msgs || "Registration failed.");
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-left">
        <h1>
          Join <span>FarmShield AI</span>
        </h1>
        <p>
          Create your free account and start monitoring your farms, detecting
          disease risks, and optimizing irrigation today.
        </p>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrapper">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div
              style={{
                width: 36, height: 36, borderRadius: 8,
                background: "var(--green-100)", color: "var(--green-700)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <Leaf size={20} />
            </div>
            <span style={{ fontWeight: 700, fontSize: "1.1rem", color: "var(--green-900)" }}>
              FarmShield AI
            </span>
          </div>
          <h2 style={{ marginTop: 20 }}>Create account</h2>
          <p className="subtitle">Fill in the details to get started</p>

          {error && <div className="form-message error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input className="form-input" placeholder="Juan" value={form.first_name} onChange={set("first_name")} required />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input className="form-input" placeholder="dela Cruz" value={form.last_name} onChange={set("last_name")} required />
              </div>
            </div>
            <div className="form-group">
              <label>Username</label>
              <input className="form-input" placeholder="juanfarmer" value={form.username} onChange={set("username")} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input className="form-input" type="email" placeholder="juan@email.com" value={form.email} onChange={set("email")} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Password</label>
                <input className="form-input" type="password" placeholder="Min 8 characters" value={form.password} onChange={set("password")} required minLength={8} />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input className="form-input" type="password" placeholder="Repeat password" value={form.password_confirm} onChange={set("password_confirm")} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: "12px" }} disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
