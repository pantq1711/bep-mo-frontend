import { Routes, Route } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import RestaurantProfilePage from "./pages/RestaurantProfilePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardLayout from "./pages/dashboard/DashboardLayout";
import CreateRestaurantPage from "./pages/dashboard/CreateRestaurantPage";
import DashboardOverviewPage from "./pages/dashboard/DashboardOverviewPage";
import DashboardDishesPage from "./pages/dashboard/DashboardDishesPage";
import DashboardVideosPage from "./pages/dashboard/DashboardVideosPage";
import DashboardIngredientSourcesPage from "./pages/dashboard/DashboardIngredientSourcesPage";
import DashboardProofsPage from "./pages/dashboard/DashboardProofsPage";
import AdminPage from "./pages/admin/AdminPage";

export default function App() {
  const { initializing } = useAuth();

  // Đang thử silent-refresh bằng refresh token trong localStorage — tránh nháy
  // giao diện "chưa đăng nhập" rồi lại đổi sang "đã đăng nhập" ngay sau đó.
  if (initializing) {
    return (
      <main className="app__initializing" role="status" aria-live="polite">
        <span className="app__loading-dot" aria-hidden="true" />
        Đang tải Bếp Mở…
      </main>
    );
  }

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/restaurants/:id" element={<RestaurantProfilePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <AdminPage />
            </ProtectedRoute>
          }
        />

        {/* Owner dashboard — mọi route con đều yêu cầu đã đăng nhập.
            DashboardLayout tự xử lý riêng "/dashboard/new" (bỏ qua shell/tab nav)
            và tự redirect sang đó nếu owner chưa tạo restaurant. */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requiredRole="RESTAURANT_OWNER">
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="new" element={<CreateRestaurantPage />} />
          <Route index element={<DashboardOverviewPage />} />
          <Route path="dishes" element={<DashboardDishesPage />} />
          <Route path="videos" element={<DashboardVideosPage />} />
          <Route path="ingredient-sources" element={<DashboardIngredientSourcesPage />} />
          <Route path="proofs" element={<DashboardProofsPage />} />
        </Route>
      </Routes>
    </>
  );
}