import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { uploadToCloudinary, isCloudinaryConfigured } from "../../api/cloudinary";
import { listVideos, uploadVideo, hideVideo, deleteVideo } from "../../api/videos";
import { formatBytes, readVideoDuration } from "../../utils/media";
import "./DashboardVideosPage.css";

const VIDEO_TYPES = [
  { value: "INGREDIENT_RECEIVING", label: "Nhận nguyên liệu" },
  { value: "KITCHEN", label: "Khu bếp" },
  { value: "HYGIENE", label: "Vệ sinh" },
  { value: "PREP", label: "Sơ chế" },
];

export default function DashboardVideosPage() {
  const { restaurant, reload: reloadDashboard } = useOutletContext();
  const fileInputRef = useRef(null);
  const [videos, setVideos] = useState(null);
  const [type, setType] = useState(VIDEO_TYPES[0].value);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedAsset, setUploadedAsset] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  function reload() {
    listVideos(restaurant.id).then(setVideos).catch(() => setError("Không tải được danh sách video."));
  }

  useEffect(reload, [restaurant.id]);

  function resetUploadState() {
    setSelectedFile(null);
    setUploadedAsset(null);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    setUploadedAsset(null);
    setUploadProgress(0);
    setError(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedFile && !uploadedAsset) {
      setError("Chọn một file video trước khi đăng.");
      return;
    }

    setBusy(true);
    setError(null);

    let asset = uploadedAsset;
    let localDuration = null;

    try {
      if (!asset) {
        if (selectedFile.type && !selectedFile.type.startsWith("video/")) {
          throw new Error("File đã chọn không phải video.");
        }

        try {
          localDuration = await readVideoDuration(selectedFile);
        } catch {
          // Một số codec/trình duyệt không đọc được metadata trước upload.
          // Cloudinary sẽ trả duration sau khi upload thành công, nên tiếp tục luồng.
        }

        if (localDuration != null && localDuration > 60) {
          throw new Error("Video minh bạch tối đa 60 giây. Hãy chọn video ngắn hơn.");
        }

        asset = await uploadToCloudinary(selectedFile, {
          resourceType: "video",
          onProgress: setUploadProgress,
        });
        setUploadedAsset(asset);
      }

      const duration = Number(asset.duration ?? localDuration);
      if (!Number.isFinite(duration) || duration <= 0) {
        throw new Error("Không xác định được thời lượng video từ Cloudinary.");
      }
      if (duration > 60) {
        throw new Error("Video minh bạch tối đa 60 giây.");
      }

      const fileSizeBytes = Number(asset.bytes ?? selectedFile?.size);
      if (!Number.isFinite(fileSizeBytes) || fileSizeBytes <= 0) {
        throw new Error("Không xác định được dung lượng video.");
      }

      await uploadVideo(restaurant.id, {
        type,
        cloudinaryUrl: asset.secureUrl,
        cloudinaryPublicId: asset.publicId,
        thumbnailUrl: null,
        durationSeconds: Math.max(1, Math.ceil(duration)),
        fileSizeBytes,
      });

      setType(VIDEO_TYPES[0].value);
      resetUploadState();
      setShowForm(false);
      reload();
      reloadDashboard(); // điểm minh bạch có thể đổi
    } catch (err) {
      if (asset?.publicId && err.response) {
        setError(
          "File đã upload lên Cloudinary nhưng metadata chưa lưu được vào Bếp Mở. " +
            "Bấm Đăng video lần nữa để thử lưu lại mà không upload lại file.",
        );
      } else {
        setError(err.response?.data?.message ?? err.message ?? "Không đăng được video.");
      }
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
        Video được tải trực tiếp từ trình duyệt lên Cloudinary, sau đó Bếp Mở chỉ lưu URL và metadata.
        Video minh bạch tối đa 60 giây.
      </div>

      {!isCloudinaryConfigured() && (
        <div className="dash-videos__config-warning">
          Chưa cấu hình Cloudinary. Tạo unsigned upload preset rồi điền
          <code> VITE_CLOUDINARY_CLOUD_NAME </code> và
          <code> VITE_CLOUDINARY_UPLOAD_PRESET </code> trong file <code>.env</code>.
        </div>
      )}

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
            <select value={type} onChange={(e) => setType(e.target.value)} disabled={busy}>
              {VIDEO_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          <label className="dash-videos__form-full">
            <span>Chọn video từ máy</span>
            <input
              ref={fileInputRef}
              required={!uploadedAsset}
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              disabled={busy}
            />
          </label>

          {selectedFile && (
            <p className="dash-videos__file-info">
              {selectedFile.name} · {formatBytes(selectedFile.size)}
            </p>
          )}

          {uploadedAsset && (
            <p className="dash-videos__uploaded-note">
              File đã có trên Cloudinary. Nếu lần lưu metadata trước thất bại, bấm Đăng video để thử lại.
            </p>
          )}

          {busy && uploadProgress > 0 && uploadProgress < 100 && (
            <div className="dash-videos__progress">
              <progress max="100" value={uploadProgress} />
              <span>{uploadProgress}%</span>
            </div>
          )}

          <p className="dash-videos__form-hint">
            Đăng video mới cùng loại sẽ tự động thay video cũ (chỉ 1 video ACTIVE mỗi loại).
          </p>

          <div className="dash-videos__form-actions">
            <button type="submit" disabled={busy || !isCloudinaryConfigured()}>
              {busy ? (uploadProgress < 100 ? `Đang tải ${uploadProgress}%…` : "Đang lưu…") : "Đăng video"}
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
