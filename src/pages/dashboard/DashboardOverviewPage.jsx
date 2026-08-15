import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { updateRestaurant } from "../../api/restaurants";
import { getApiErrorMessage } from "../../api/errors";
import "./DashboardOverviewPage.css";

export default function DashboardOverviewPage() {
  const { restaurant, score, reload } = useOutletContext();
  const [form, setForm] = useState({
    name: restaurant.name,
    address: restaurant.address,
    category: restaurant.category ?? "",
    description: restaurant.description ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await updateRestaurant(restaurant.id, {
        name: form.name,
        address: form.address,
        category: form.category,
        description: form.description,
      });
      reload();
      setMessage({ type: "ok", text: "Đã lưu." });
    } catch (err) {
      setMessage({ type: "error", text: getApiErrorMessage(err, "Không lưu được, thử lại.") });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="dash-overview">
      <div className="dash-overview__score-note">
        {score ? (
          <p>
            Điểm minh bạch hiện tại: <strong>{score.score}/{score.maxScore}</strong> — tính theo mức độ bạn
            công khai video khu vực, nguồn nguyên liệu và bằng chứng gần đây, không phải chứng nhận VSATTP.
          </p>
        ) : (
          <p role="status">Điểm minh bạch tạm thời chưa khả dụng. Bạn vẫn có thể quản lý dữ liệu quán.</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="dash-overview__form">
        <label className="dash-overview__field">
          <span>Tên quán</span>
          <input required maxLength={150} value={form.name} onChange={update("name")} />
        </label>

        <label className="dash-overview__field">
          <span>Địa chỉ</span>
          <input required maxLength={255} value={form.address} onChange={update("address")} />
        </label>

        <label className="dash-overview__field">
          <span>Loại hình</span>
          <input maxLength={80} value={form.category} onChange={update("category")} />
        </label>

        <label className="dash-overview__field">
          <span>Mô tả</span>
          <textarea rows={4} value={form.description} onChange={update("description")} />
        </label>

        {message && (
          <p className={"dash-overview__message dash-overview__message--" + message.type}>{message.text}</p>
        )}

        <button type="submit" className="dash-overview__submit" disabled={saving}>
          {saving ? "Đang lưu…" : "Lưu thay đổi"}
        </button>
      </form>
    </section>
  );
}
