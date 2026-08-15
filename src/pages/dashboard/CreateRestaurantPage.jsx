import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { createRestaurant } from "../../api/restaurants";
import { getApiErrorMessage } from "../../api/errors";
import "./CreateRestaurantPage.css";

export default function CreateRestaurantPage() {
  const { reload } = useOutletContext();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", description: "", address: "", category: "" });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await createRestaurant({
        name: form.name,
        description: form.description || null,
        address: form.address,
        category: form.category || null,
      });
      reload();
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Không tạo được hồ sơ quán. Kiểm tra lại thông tin."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="create-restaurant">
      <h1 className="create-restaurant__title">Tạo hồ sơ quán</h1>
      <p className="create-restaurant__sub">
        Đây là bước đầu tiên trước khi vào bảng quản lý. Mỗi tài khoản chủ quán chỉ tạo được 1 hồ sơ.
      </p>

      <form onSubmit={handleSubmit}>
        <label className="create-restaurant__field">
          <span>Tên quán *</span>
          <input required value={form.name} onChange={update("name")} maxLength={150} />
        </label>

        <label className="create-restaurant__field">
          <span>Địa chỉ *</span>
          <input required value={form.address} onChange={update("address")} maxLength={255} />
        </label>

        <label className="create-restaurant__field">
          <span>Loại hình (tuỳ chọn)</span>
          <input value={form.category} onChange={update("category")} maxLength={80} placeholder="Vd: Bún phở, Cơm văn phòng..." />
        </label>

        <label className="create-restaurant__field">
          <span>Mô tả (tuỳ chọn)</span>
          <textarea rows={4} value={form.description} onChange={update("description")} />
        </label>

        {error && <p className="create-restaurant__error">{error}</p>}

        <button type="submit" className="create-restaurant__submit" disabled={submitting}>
          {submitting ? "Đang tạo…" : "Tạo hồ sơ quán"}
        </button>
      </form>
    </div>
  );
}
