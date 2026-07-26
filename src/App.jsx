import { Routes, Route } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import RestaurantProfilePage from "./pages/RestaurantProfilePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

export default function App() {
  const { initializing } = useAuth();

  // Đang thử silent-refresh bằng refresh token trong localStorage — tránh nháy
  // giao diện "chưa đăng nhập" rồi lại đổi sang "đã đăng nhập" ngay sau đó.
  if (initializing) return null;

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/restaurants/:id" element={<RestaurantProfilePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </>
  );
}
