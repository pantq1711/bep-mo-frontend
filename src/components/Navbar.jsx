import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar__brand">
        Bếp Mở
      </Link>
      <nav className="navbar__links">
        {user ? (
          <>
            {user.role === "RESTAURANT_OWNER" && (
              <Link to="/dashboard" className="navbar__link">
                Bảng quản lý
              </Link>
            )}
            <span className="navbar__email">{user.email}</span>
            <button className="navbar__link-btn" onClick={handleLogout}>
              Đăng xuất
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="navbar__link">
              Đăng nhập
            </Link>
            <Link to="/register" className="navbar__cta">
              Đăng ký cho quán
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}