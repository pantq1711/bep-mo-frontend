import "./DishRow.css";

function formatPrice(price) {
  return new Intl.NumberFormat("vi-VN").format(price) + "đ";
}

export default function DishRow({ dish }) {
  return (
    <div className="dish-row">
      <div>
        <span className="dish-row__name">{dish.name}</span>
        {dish.category && <span className="dish-row__category"> · {dish.category}</span>}
        {dish.description && <p className="dish-row__desc">{dish.description}</p>}
      </div>
      <span className="dish-row__price">{formatPrice(dish.price)}</span>
    </div>
  );
}
