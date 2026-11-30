import { Link, useNavigate } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";

export default function Navbar() {
  const { count, resetToGuest } = useReadingList();
  const navigate = useNavigate();
  const loggedIn = Boolean(localStorage.getItem("token"));

  const logout = () => {
    localStorage.removeItem("token");
    resetToGuest();
    navigate("/login");
  };

  return (
    <nav style={{ display: "flex", gap: "1rem", padding: "0.75rem 1rem", alignItems: "center" }}>
      <Link to="/">Home</Link>
      <Link to="/reading-list">Reading list ({count})</Link>
      <Link to="/book-space">Book a space</Link>
      <span style={{ marginLeft: "auto", display: "flex", gap: "1rem" }}>
        {loggedIn ? (
          <button onClick={logout}>Log out</button>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </span>
    </nav>
  );
}
