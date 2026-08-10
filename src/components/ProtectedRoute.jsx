import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Chỉ check "đã đăng nhập chưa" ở đây. Việc "đã có restaurant chưa" là logic
// riêng của domain dashboard, xử lý trong DashboardLayout — không trộn 2 việc
// vào 1 guard để tránh phải gọi API kiểm tra restaurant ở mọi route được bảo vệ.
export default function ProtectedRoute({ children, requiredRole }) {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return null;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}
