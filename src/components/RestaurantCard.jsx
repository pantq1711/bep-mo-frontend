import { Link } from "react-router-dom";
import "./RestaurantCard.css";

export default function RestaurantCard({ restaurant }) {
  return (
    <Link to={`/restaurants/${restaurant.id}`} className="r-card">
      <div className="r-card__thumb" aria-hidden="true">
        {restaurant.avatarUrl ? (
          <img src={restaurant.avatarUrl} alt="" />
        ) : (
          <span className="r-card__thumb-fallback">{restaurant.name?.[0] ?? "?"}</span>
        )}
      </div>
      <div className="r-card__body">
        <h3 className="r-card__name">{restaurant.name}</h3>
        <p className="r-card__address">{restaurant.address}</p>
        {restaurant.category && <span className="r-card__tag">{restaurant.category}</span>}
      </div>
    </Link>
  );
}
