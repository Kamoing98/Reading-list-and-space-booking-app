import { useState } from "react";
import { api } from "../api";

// Replace with a fetch from your /spaces endpoint if you have one.
const SPACES = [
  { id: "study-room-1", label: "Study Room 1" },
  { id: "study-room-2", label: "Study Room 2" },
  { id: "meeting-room", label: "Meeting Room" },
  { id: "quiet-zone", label: "Quiet Zone" },
];

const today = () => new Date().toISOString().slice(0, 10);
const EMPTY = { space: "", date: "", startTime: "", endTime: "" };

export default function SpaceBookingPage() {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.endTime <= form.startTime) {
      setError("End time must be after start time.");
      return;
    }

    setLoading(true);
    try {
      await api("/bookings", { method: "POST", body: form, auth: true });
      setSuccess("Space booked.");
      setForm(EMPTY);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 360, margin: "2rem auto", display: "grid", gap: "0.75rem" }}>
      <h1>Book a space</h1>
      <label>
        Space
        <select name="space" value={form.space} onChange={handleChange} required>
          <option value="">Choose a space</option>
          {SPACES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </label>
      <label>
        Date
        <input type="date" name="date" min={today()} value={form.date} onChange={handleChange} required />
      </label>
      <label>
        Start time
        <input type="time" name="startTime" value={form.startTime} onChange={handleChange} required />
      </label>
      <label>
        End time
        <input type="time" name="endTime" value={form.endTime} onChange={handleChange} required />
      </label>
      {error && <p role="alert" style={{ color: "crimson" }}>{error}</p>}
      {success && <p role="status" style={{ color: "green" }}>{success}</p>}
      <button type="submit" disabled={loading}>{loading ? "Booking…" : "Book space"}</button>
    </form>
  );
}
