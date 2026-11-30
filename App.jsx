import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ReadingListProvider } from "./context/ReadingListContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SpaceBookingPage from "./pages/SpaceBookingPage";

// Swap these placeholders for your real pages.
const Home = () => <h1>Library</h1>;
const ReadingListPage = () => <h1>Reading list</h1>;

export default function App() {
  return (
    <BrowserRouter>
      <ReadingListProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/reading-list" element={<ReadingListPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/book-space"
            element={
              <ProtectedRoute>
                <SpaceBookingPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </ReadingListProvider>
    </BrowserRouter>
  );
}
