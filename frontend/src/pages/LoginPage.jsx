import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "../App.css";
import bgImage from "../img/farmBG.png";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(form);
      navigate("/dashboard");
    } catch (err) {
      console.error("LOGIN ERROR:", err);
      console.error("LOGIN RESPONSE:", err.response);
      console.error("LOGIN DATA:", err.response?.data);

      setError("Invalid username or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page"
      style={{ backgroundImage: `url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
      }}>
      <div className="login-container">
        <h1 className="login-title">FarmShield AI</h1>
        <p className="login-subtitle">Sign in to your account</p>

        {error && <div className="form-message error">{error}</div>}

        <form className="login-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter your username"
            value={form.username}
            onChange={set("username")}
            required
          />

          <input
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={set("password")}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="login-footer">
          Don&apos;t have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}