import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { getMyRestaurant, getTransparencyScore } from "../../api/restaurants";
import TransparencyStamp from "../../components/TransparencyStamp";
import "./DashboardLayout.css";

const TABS = [
  { to: "/dashboard", label: "Tổng quan", end: true },
  { to: "/dashboard/dishes", label: "Món ăn" },
  { to: "/dashboard/videos", label: "Video minh bạch" },
  { to: "/dashboard/ingredient-sources", label: "Nguồn nguyên liệu" },
  { to: "/dashboard/proofs", label: "Bằng chứng gần đây" },
];

export default function DashboardLayout() {
  const location = useLocation();
  const [restaurant, setRestaurant] = useState(null);
  const [score, setScore] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | needsCreate | error

  const reload = useCallback(async () => {
    setStatus("loading");

    let currentRestaurant;
    try {
      currentRestaurant = await getMyRestaurant();
    } catch (err) {
      if (err.response?.status === 404) {
        setRestaurant(null);
        setScore(null);
        setStatus("needsCreate");
      } else {
        setStatus("error");
      }
      return;
    }

    setRestaurant(currentRestaurant);

    try {
      const currentScore = await getTransparencyScore(currentRestaurant.id);
      setScore(currentScore);
    } catch {
      setScore(null);
    }
    setStatus("ready");
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  // Đang ở /dashboard/new (trang tạo hồ sơ lần đầu) thì không áp shell/tab nav —
  // trang đó tự render toàn màn hình, chỉ cần cho qua.
  if (location.pathname === "/dashboard/new") {
    return <Outlet context={{ restaurant, reload }} />;
  }

  if (status === "loading") {
    return <p className="dash__status">Đang tải hồ sơ quán…</p>;
  }

  if (status === "needsCreate") {
    return <Navigate to="/dashboard/new" replace />;
  }

  if (status === "error") {
    return (
      <div className="dash__status dash__status--error" role="alert">
        <p>Không tải được dữ liệu quán. Vui lòng thử lại.</p>
        <button type="button" className="dash__retry" onClick={reload}>
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="dash">
      <header className="dash__header">
        <div>
          <p className="dash__eyebrow">Bảng quản lý quán</p>
          <h1 className="dash__name">{restaurant.name}</h1>
        </div>
        <div className="dash__header-actions">
          <Link className="dash__public-link" to={`/restaurants/${restaurant.id}`}>
            Xem hồ sơ công khai ↗
          </Link>
          {score ? (
            <TransparencyStamp score={score.score} maxScore={score.maxScore} />
          ) : (
            <div className="dash__score-unavailable" role="status">
              Điểm minh bạch tạm thời chưa khả dụng.
            </div>
          )}
        </div>
      </header>

      <nav className="dash__tabs">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) => "dash__tab" + (isActive ? " dash__tab--active" : "")}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <div className="dash__content">
        <Outlet context={{ restaurant, score, reload }} />
      </div>
    </div>
  );
}
