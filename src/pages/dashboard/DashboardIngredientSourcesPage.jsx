import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  listIngredientSources,
  createIngredientSource,
  updateIngredientSource,
  deleteIngredientSource,
} from "../../api/ingredientSources";
import { getApiErrorMessage } from "../../api/errors";
import "./DashboardIngredientSourcesPage.css";

const SOURCE_TYPES = [
  { value: "LOCAL_MARKET", label: "Chợ dân sinh" },
  { value: "WHOLESALE_MARKET", label: "Chợ đầu mối" },
  { value: "DIRECT_FARM", label: "Trực tiếp từ nông trại" },
  { value: "SUPPLIER_COMPANY", label: "Công ty cung ứng" },
  { value: "SUPERMARKET", label: "Siêu thị" },
  { value: "OTHER", label: "Khác" },
];

const EMPTY_FORM = { name: "", sourceType: SOURCE_TYPES[0].value, note: "" };

export default function DashboardIngredientSourcesPage() {
  const { restaurant, reload: reloadDashboard } = useOutletContext();
  const [sources, setSources] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  function reload() {
    listIngredientSources(restaurant.id)
      .then(setSources)
      .catch(() => setError("Không tải được danh sách nguồn nguyên liệu."));
  }

  useEffect(reload, [restaurant.id]);

  function startCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function startEdit(source) {
    setEditingId(source.id);
    setForm({ name: source.name, sourceType: source.sourceType, note: source.note ?? "" });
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
      sourceType: form.sourceType,
      note: editingId ? form.note : form.note || null,
    };
    try {
      if (editingId) {
        await updateIngredientSource(restaurant.id, editingId, payload);
      } else {
        await createIngredientSource(restaurant.id, payload);
      }
      setShowForm(false);
      reload();
      reloadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, "Không lưu được nguồn nguyên liệu."));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(source) {
    if (!window.confirm(`Xoá nguồn "${source.name}"?`)) return;
    try {
      await deleteIngredientSource(restaurant.id, source.id);
      reload();
      reloadDashboard();
    } catch {
      setError("Không xoá được.");
    }
  }

  if (!sources) return <p className="dash-sources__status">Đang tải…</p>;

  return (
    <section className="dash-sources">
      <div className="dash-sources__toolbar">
        <h2 className="dash-sources__title">Nguồn nguyên liệu ({sources.length})</h2>
        <button className="dash-sources__add-btn" onClick={startCreate}>
          + Thêm nguồn
        </button>
      </div>

      {error && <p className="dash-sources__error">{error}</p>}

      {showForm && (
        <form className="dash-sources__form" onSubmit={handleSubmit}>
          <label>
            <span>Tên nguồn</span>
            <input required maxLength={150} value={form.name} onChange={update("name")} placeholder="Vd: Chợ Long Biên" />
          </label>
          <label>
            <span>Loại nguồn</span>
            <select value={form.sourceType} onChange={update("sourceType")}>
              {SOURCE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label className="dash-sources__form-full">
            <span>Ghi chú</span>
            <textarea rows={2} value={form.note} onChange={update("note")} />
          </label>
          <div className="dash-sources__form-actions">
            <button type="button" onClick={() => setShowForm(false)}>
              Huỷ
            </button>
            <button type="submit" disabled={busy}>
              {busy ? "Đang lưu…" : editingId ? "Cập nhật" : "Tạo"}
            </button>
          </div>
        </form>
      )}

      {sources.length === 0 ? (
        <p className="dash-sources__empty">Chưa khai nguồn nguyên liệu nào.</p>
      ) : (
        <div className="dash-sources__list">
          {sources.map((s) => (
            <div key={s.id} className="dash-sources__row">
              <div>
                <span className="dash-sources__row-name">{s.name}</span>
                <span className="dash-sources__row-type">
                  {SOURCE_TYPES.find((t) => t.value === s.sourceType)?.label ?? s.sourceType}
                </span>
              </div>
              <div className="dash-sources__row-actions">
                <button onClick={() => startEdit(s)}>Sửa</button>
                <button onClick={() => handleDelete(s)}>Xoá</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
