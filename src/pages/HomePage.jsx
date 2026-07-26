import { useEffect, useState } from "react";
import { listRestaurants } from "../api/restaurants";
import RestaurantCard from "../components/RestaurantCard";
import "./HomePage.css";

export default function HomePage() {
  const [restaurants, setRestaurants] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  useEffect(() => {
    listRestaurants(0, 20)
      .then((data) => {
        setRestaurants(data.items ?? data.content ?? []);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  return (
    <div className="home">
      <section className="home__hero">
        <span className="home__eyebrow">Hồ sơ minh bạch cho quán ăn</span>
        <h1 className="home__title">
          Không chấm điểm vệ sinh.
          <br />
          Chỉ cho xem quán đã công khai gì.
        </h1>
        <p className="home__sub">
          Bếp Mở không phải app đặt món hay chấm sao. Mỗi quán tự đăng nguồn nguyên liệu, video khu vực
          vận hành và bằng chứng gần đây — bạn tự đọc, tự đánh giá.
        </p>
      </section>

      <section className="home__list">
        {status === "loading" && <p className="home__status">Đang tải danh sách quán…</p>}
        {status === "error" && (
          <p className="home__status home__status--error">
            Không tải được danh sách quán. Kiểm tra backend đã chạy chưa (mặc định http://localhost:8080).
          </p>
        )}
        {status === "ready" && restaurants.length === 0 && (
          <p className="home__status">Chưa có quán nào đăng ký hồ sơ.</p>
        )}
        {status === "ready" && restaurants.length > 0 && (
          <div className="home__grid">
            {restaurants.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
