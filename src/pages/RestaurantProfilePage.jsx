import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  getRestaurant,
  listDishes,
  listVideos,
  listIngredientSources,
  listRecentProofs,
  getTransparencyScore,
} from "../api/restaurants";
import TransparencyStamp from "../components/TransparencyStamp";
import VideoTile from "../components/VideoTile";
import SourceChip from "../components/SourceChip";
import ProofEntry from "../components/ProofEntry";
import DishRow from "../components/DishRow";
import "./RestaurantProfilePage.css";

export default function RestaurantProfilePage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    setStatus("loading");
    Promise.all([
      getRestaurant(id),
      listDishes(id),
      listVideos(id),
      listIngredientSources(id),
      listRecentProofs(id),
      // Transparency Score is non-critical display data. A Redis/cache outage must not
      // prevent the public restaurant profile, dishes, videos, sources and proofs from rendering.
      getTransparencyScore(id).catch(() => null),
    ])
      .then(([restaurant, dishes, videos, sources, proofs, score]) => {
        setData({ restaurant, dishes, videos, sources, proofs, score });
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [id]);

  if (status === "loading") return <p className="profile__status">Đang tải hồ sơ quán…</p>;
  if (status === "error") return <p className="profile__status profile__status--error">Không tải được hồ sơ quán này.</p>;

  const { restaurant, dishes, videos, sources, proofs, score } = data;

  return (
    <div className="profile">
      <Link to="/" className="profile__back">
        ← Danh sách quán
      </Link>

      <header className="profile__header">
        <div>
          <h1 className="profile__name">{restaurant.name}</h1>
          <p className="profile__address">{restaurant.address}</p>
          {restaurant.description && <p className="profile__desc">{restaurant.description}</p>}
        </div>
        {score ? (
          <TransparencyStamp score={score.score} maxScore={score.maxScore} />
        ) : (
          <div className="profile__score-unavailable" role="status">
            Điểm minh bạch tạm thời chưa khả dụng.
          </div>
        )}
      </header>

      <section className="profile__section">
        <h2 className="profile__section-title">Video khu vực vận hành</h2>
        {videos.length === 0 ? (
          <p className="profile__empty">Quán chưa đăng video nào.</p>
        ) : (
          <div className="profile__video-row">
            {videos.map((v) => (
              <VideoTile key={v.id} video={v} />
            ))}
          </div>
        )}
      </section>

      <section className="profile__section">
        <h2 className="profile__section-title">Nguồn nguyên liệu tự khai</h2>
        {sources.length === 0 ? (
          <p className="profile__empty">Quán chưa khai nguồn nguyên liệu.</p>
        ) : (
          <div className="profile__chip-row">
            {sources.map((s) => (
              <SourceChip key={s.id} source={s} />
            ))}
          </div>
        )}
      </section>

      <section className="profile__section">
        <h2 className="profile__section-title">Bằng chứng gần đây</h2>
        {proofs.length === 0 ? (
          <p className="profile__empty">Chưa có bằng chứng nào được đăng.</p>
        ) : (
          <div className="profile__ledger">
            {proofs.map((p, i) => (
              <ProofEntry key={p.id} index={i + 1} proof={p} />
            ))}
          </div>
        )}
      </section>

      <section className="profile__section">
        <h2 className="profile__section-title">Thực đơn</h2>
        {dishes.length === 0 ? (
          <p className="profile__empty">Chưa có món nào.</p>
        ) : (
          <div className="profile__dish-list">
            {dishes.map((d) => (
              <DishRow key={d.id} dish={d} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
