import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  listDishesForOwner,
  createDish,
  updateDish,
  setDishAvailability,
  deleteDish,
} from "../../api/dishes";
import { getApiErrorMessage } from "../../api/errors";
import "./DashboardDishesPage.css";

const EMPTY_FORM = { name: "", description: "", price: "", category: "" };

export default function DashboardDishesPage() {
  const { restaurant } = useOutletContext();
  const [dishes, setDishes] = useState(null);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);

  function reload() {
    listDishesForOwner(restaurant.id).then(setDishes).catch(() => setError("Không tải được danh sách món."));
  }

  useEffect(reload, [restaurant.id]);

  function startCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function startEdit(dish) {
    setEditingId(dish.id);
    setForm({
      name: dish.name,
      description: dish.description ?? "",
      price: String(dish.price),
      category: dish.category ?? "",
    });
    setShowForm(true);
  }

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const payload = {
      name: form.name,
      description: editingId ? form.description : form.description || null,
      price: Number(form.price),
      category: editingId ? form.category : form.category || null,
    };
    try {
      if (editingId) {
        await updateDish(restaurant.id, editingId, payload);
      } else {
        await createDish(restaurant.id, payload);
      }
      setShowForm(false);
      reload();
    } catch (err) {
      setError(getApiErrorMessage(err, "Không lưu được món ăn."));
    } finally {
      setBusy(false);
    }
  }

  async function toggleAvailability(dish) {
    try {
      await setDishAvailability(restaurant.id, dish.id, !dish.isAvailable);
      reload();
    } catch {
      setError("Không đổi được trạng thái món.");
    }
  }

  async function handleDelete(dish) {
    if (!window.confirm(`Xoá món "${dish.name}"?`)) return;
    try {
      await deleteDish(restaurant.id, dish.id);
      reload();
    } catch {
      setError("Không xoá được món.");
    }
  }

  if (!dishes) return <p className="dash-dishes__status">Đang tải…</p>;

  return (
    <section className="dash-dishes">
      <div className="dash-dishes__toolbar">
        <h2 className="dash-dishes__title">Thực đơn ({dishes.length})</h2>
        <button className="dash-dishes__add-btn" onClick={startCreate}>
          + Thêm món
        </button>
      </div>

      {error && <p className="dash-dishes__error">{error}</p>}

      {showForm && (
        <form className="dash-dishes__form" onSubmit={handleSubmit}>
          <label>
            <span>Tên món</span>
            <input required maxLength={150} value={form.name} onChange={update("name")} />
          </label>
          <label>
            <span>Giá (VNĐ)</span>
            <input required type="number" min="0" step="1000" value={form.price} onChange={update("price")} />
          </label>
          <label>
            <span>Danh mục</span>
            <input maxLength={80} value={form.category} onChange={update("category")} placeholder="Vd: Món chính" />
          </label>
          <label className="dash-dishes__form-full">
            <span>Mô tả</span>
            <textarea rows={2} value={form.description} onChange={update("description")} />
          </label>
          <div className="dash-dishes__form-actions">
            <button type="button" onClick={() => setShowForm(false)}>
              Huỷ
            </button>
            <button type="submit" disabled={busy}>
              {busy ? "Đang lưu…" : editingId ? "Cập nhật" : "Tạo món"}
            </button>
          </div>
        </form>
      )}

      {dishes.length === 0 ? (
        <p className="dash-dishes__empty">Chưa có món nào — bấm "Thêm món" để bắt đầu.</p>
      ) : (
        <div className="dash-dishes__list">
          {dishes.map((d) => (
            <div key={d.id} className={"dash-dishes__row" + (d.isAvailable ? "" : " dash-dishes__row--hidden")}>
              <div className="dash-dishes__row-main">
                <span className="dash-dishes__row-name">{d.name}</span>
                <span className="dash-dishes__row-price">{Number(d.price).toLocaleString("vi-VN")}đ</span>
                {!d.isAvailable && <span className="dash-dishes__row-badge">Đang ẩn</span>}
              </div>
              <div className="dash-dishes__row-actions">
                <button onClick={() => toggleAvailability(d)}>{d.isAvailable ? "Ẩn" : "Hiện"}</button>
                <button onClick={() => startEdit(d)}>Sửa</button>
                <button onClick={() => handleDelete(d)}>Xoá</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
