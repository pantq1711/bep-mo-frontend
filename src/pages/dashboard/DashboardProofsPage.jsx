import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { listRecentProofs, createRecentProof, deleteRecentProof } from "../../api/recentProofs";
import "./DashboardProofsPage.css";

const PROOF_TYPES = [
  { value: "INGREDIENT_PHOTO", label: "Ảnh nguyên liệu" },
  { value: "INVOICE", label: "Hoá đơn" },
  { value: "DELIVERY_NOTE", label: "Phiếu giao hàng" },
  { value: "PACKAGE_LABEL", label: "Nhãn bao bì" },
  { value: "RECEIVING_VIDEO", label: "Video nhận hàng" },
];

const EMPTY_FORM = { proofType: PROOF_TYPES[0].value, mediaUrl: "", cloudinaryPublicId: "", note: "" };

export default function DashboardProofsPage() {
  const { restaurant, reload: reloadDashboard } = useOutletContext();
  const [proofs, setProofs] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  function reload() {
    listRecentProofs(restaurant.id).then(setProofs).catch(() => setError("Không tải được danh sách bằng chứng."));
  }

  useEffect(reload, [restaurant.id]);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await createRecentProof(restaurant.id, {
        proofType: form.proofType,
        mediaUrl: form.mediaUrl,
        cloudinaryPublicId: form.cloudinaryPublicId,
        note: form.note || null,
      });
      setForm(EMPTY_FORM);
      setShowForm(false);
      reload();
      reloadDashboard(); // Freshness score có thể đổi
    } catch (err) {
      setError(err.response?.data?.message ?? "Không lưu được bằng chứng.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(proof) {
    if (!window.confirm("Xoá bằng chứng này?")) return;
    try {
      await deleteRecentProof(restaurant.id, proof.id);
      reload();
      reloadDashboard();
    } catch {
      setError("Không xoá được.");
    }
  }

  if (!proofs) return <p className="dash-proofs__status">Đang tải…</p>;

  return (
    <section className="dash-proofs">
      <div className="dash-proofs__note">
        Chỉ hiện 3 bằng chứng gần nhất — đúng thiết kế backend, không phải lỗi tải thiếu.
      </div>

      <div className="dash-proofs__toolbar">
        <h2 className="dash-proofs__title">Bằng chứng gần đây</h2>
        <button className="dash-proofs__add-btn" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Đóng" : "+ Thêm bằng chứng"}
        </button>
      </div>

      {error && <p className="dash-proofs__error">{error}</p>}

      {showForm && (
        <form className="dash-proofs__form" onSubmit={handleSubmit}>
          <label>
            <span>Loại bằng chứng</span>
            <select value={form.proofType} onChange={update("proofType")}>
              {PROOF_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Cloudinary public ID</span>
            <input required value={form.cloudinaryPublicId} onChange={update("cloudinaryPublicId")} />
          </label>
          <label className="dash-proofs__form-full">
            <span>Media URL</span>
            <input required value={form.mediaUrl} onChange={update("mediaUrl")} placeholder="https://res.cloudinary.com/..." />
          </label>
          <label className="dash-proofs__form-full">
            <span>Ghi chú</span>
            <textarea rows={2} maxLength={500} value={form.note} onChange={update("note")} />
          </label>
          <div className="dash-proofs__form-actions">
            <button type="submit" disabled={busy}>
              {busy ? "Đang lưu…" : "Đăng"}
            </button>
          </div>
        </form>
      )}

      {proofs.length === 0 ? (
        <p className="dash-proofs__empty">Chưa có bằng chứng nào.</p>
      ) : (
        <div className="dash-proofs__list">
          {proofs.map((p) => (
            <div key={p.id} className="dash-proofs__row">
              <div>
                <span className="dash-proofs__row-type">
                  {PROOF_TYPES.find((t) => t.value === p.proofType)?.label ?? p.proofType}
                </span>
                <span className="dash-proofs__row-date">
                  {new Date(p.uploadedAt).toLocaleDateString("vi-VN")}
                </span>
                {p.note && <span className="dash-proofs__row-note">{p.note}</span>}
              </div>
              <button onClick={() => handleDelete(p)}>Xoá</button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
