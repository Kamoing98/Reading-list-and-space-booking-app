import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useReadingList } from "../context/ReadingListContext";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { mergeGuestList } = useReadingList();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/auth/register", { method: "POST", body: form });
      localStorage.setItem("token", data.token);
      mergeGuestList(form.email.toLowerCase());
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 360, margin: "2rem auto", display: "grid", gap: "0.75rem" }}>
      <h1>Create an account</h1>
      <label>
        Name
        <input name="name" value={form.name} onChange={handleChange} required autoComplete="name" />
      </label>
      <label>
        Email
        <input type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" />
      </label>
      <label>
        Password
        <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} autoComplete="new-password" />
      </label>
      {error && <p role="alert" style={{ color: "crimson" }}>{error}</p>}
      <button type="submit" disabled={loading}>{loading ? "Creating account…" : "Register"}</button>
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
