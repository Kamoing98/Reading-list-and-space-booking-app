import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useReadingList } from "../context/ReadingListContext";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { mergeGuestList } = useReadingList();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/auth/login", { method: "POST", body: form });
      localStorage.setItem("token", data.token);
      mergeGuestList(form.email.toLowerCase()); // stretch: keep the guest's list
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 360, margin: "2rem auto", display: "grid", gap: "0.75rem" }}>
      <h1>Log in</h1>
      <label>
        Email
        <input type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" />
      </label>
      <label>
        Password
        <input type="password" name="password" value={form.password} onChange={handleChange} required autoComplete="current-password" />
      </label>
      {error && <p role="alert" style={{ color: "crimson" }}>{error}</p>}
      <button type="submit" disabled={loading}>{loading ? "Logging in…" : "Log in"}</button>
      <p>No account? <Link to="/register">Register</Link></p>
    </form>
  );
}
