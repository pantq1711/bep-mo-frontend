import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { listVideos, uploadVideo, hideVideo, deleteVideo } from "../../api/videos";
import "./DashboardVideosPage.css";

const VIDEO_TYPES = [
  { value: "INGREDIENT_RECEIVING", label: "Nhận nguyên liệu" },
  { value: "KITCHEN", label: "Khu bếp" },
  { value: "HYGIENE", label: "Vệ sinh" },
  { value: "PREP", label: "Sơ chế" },
];

const EMPTY_FORM = {
  type: VIDEO_TYPES[0].value,
  cloudinaryUrl: "",
  cloudinaryPublicId: "",
  thumbnailUrl: "",
  durationSeconds: "",
  fileSizeBytes: "",
};

export default function DashboardVideosPage() {
  const { restaurant, reload: reloadDashboard } = useOutletContext();
  const [videos, setVideos] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  function reload() {
    listVideos(restaurant.id).then(setVideos).catch(() => setError("Không tải được danh sách video."));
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
      await uploadVideo(restaurant.id, {
        type: form.type,
        cloudinaryUrl: form.cloudinaryUrl,
        cloudinaryPublicId: form.cloudinaryPublicId,
        thumbnailUrl: form.thumbnailUrl || null,
        durationSeconds: Number(form.durationSeconds),
        fileSizeBytes: Number(form.fileSizeBytes),
      });
      setForm(EMPTY_FORM);
      setShowForm(false);
      reload();
      reloadDashboard(); // điểm minh bạch có thể đổi
    } catch (err) {
      setError(err.response?.data?.message ?? "Không lưu được video. Kiểm tra lại URL/thời lượng (tối đa 60s).");
    } finally {
      setBusy(false);
    }
  }

  async function handleHide(video) {
    if (!window.confirm("Ẩn video này? Video sẽ không còn hiện trên hồ sơ công khai.")) return;
    try {
      await hideVideo(restaurant.id, video.id);
      reload();
      reloadDashboard();
    } catch {
      setError("Không ẩn được video.");
    }
  }

  async function handleDelete(video) {
    if (!window.confirm("Xoá video này?")) return;
    try {
      await deleteVideo(restaurant.id, video.id);
      reload();
      reloadDashboard();
    } catch {
      setError("Không xoá được video.");
    }
  }

  if (!videos) return <p className="dash-videos__status">Đang tải…</p>;

  return (
    <section className="dash-videos">
      <div className="dash-videos__note">
        Chưa cấu hình Cloudinary unsigned upload preset, nên tạm thời nhập URL/publicId thủ công
        sau khi tự upload lên Cloudinary. Khi có preset, chỗ này sẽ đổi thành widget upload trực tiếp.
      </div>

      <div className="dash-videos__toolbar">
        <h2 className="dash-videos__title">Video khu vực vận hành ({videos.length}/4)</h2>
        <button className="dash-videos__add-btn" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Đóng" : "+ Đăng video"}
        </button>
      </div>

      {error && <p className="dash-videos__error">{error}</p>}

      {showForm && (
        <form className="dash-videos__form" onSubmit={handleSubmit}>
          <label>
            <span>Loại video</span>
            <select value={form.type} onChange={update("type")}>
              {VIDEO_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Thời lượng (giây, tối đa 60)</span>
            <input required type="number" min="1" max="60" value={form.durationSeconds} onChange={update("durationSeconds")} />
          </label>
          <label className="dash-videos__form-full">
            <span>Cloudinary URL</span>
            <input required value={form.cloudinaryUrl} onChange={update("cloudinaryUrl")} placeholder="https://res.cloudinary.com/..." />
          </label>
          <label>
            <span>Cloudinary public ID</span>
            <input required value={form.cloudinaryPublicId} onChange={update("cloudinaryPublicId")} />
          </label>
          <label>
            <span>Dung lượng file (bytes)</span>
            <input required type="number" min="1" value={form.fileSizeBytes} onChange={update("fileSizeBytes")} />
          </label>
          <label className="dash-videos__form-full">
            <span>Thumbnail URL (tuỳ chọn)</span>
            <input value={form.thumbnailUrl} onChange={update("thumbnailUrl")} />
          </label>

          <p className="dash-videos__form-hint">
            Đăng video mới cùng loại sẽ tự động thay video cũ (chỉ 1 video ACTIVE mỗi loại).
          </p>

          <div className="dash-videos__form-actions">
            <button type="submit" disabled={busy}>
              {busy ? "Đang lưu…" : "Đăng video"}
            </button>
          </div>
        </form>
      )}

      {videos.length === 0 ? (
        <p className="dash-videos__empty">Chưa có video nào.</p>
      ) : (
        <div className="dash-videos__list">
          {videos.map((v) => (
            <div key={v.id} className="dash-videos__row">
              <div>
                <span className="dash-videos__row-type">
                  {VIDEO_TYPES.find((t) => t.value === v.type)?.label ?? v.type}
                </span>
                <span className="dash-videos__row-duration">{v.durationSeconds}s</span>
              </div>
              <div className="dash-videos__row-actions">
                <button onClick={() => handleHide(v)}>Ẩn</button>
                <button onClick={() => handleDelete(v)}>Xoá</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
