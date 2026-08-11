import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { issueUploadSession } from "../../api/mediaUploads";
import { uploadToCloudinary } from "../../api/cloudinary";
import { listVideos, uploadVideo, hideVideo, deleteVideo } from "../../api/videos";
import { formatBytes, readVideoDuration } from "../../utils/media";
import "./DashboardVideosPage.css";

const VIDEO_TYPES = [
  { value: "INGREDIENT_RECEIVING", label: "Nhận nguyên liệu" },
  { value: "KITCHEN", label: "Khu bếp" },
  { value: "HYGIENE", label: "Vệ sinh" },
  { value: "PREP", label: "Sơ chế" },
];

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export default function DashboardVideosPage() {
  const { restaurant, reload: reloadDashboard } = useOutletContext();
  const fileInputRef = useRef(null);
  const [videos, setVideos] = useState(null);
  const [type, setType] = useState(VIDEO_TYPES[0].value);
  const [selectedFile, setSelectedFile] = useState(null);
  const [pendingFinalize, setPendingFinalize] = useState(null);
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
    setPendingFinalize(null);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleTypeChange(e) {
    setType(e.target.value);
    resetUploadState();
    setError(null);
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    setPendingFinalize(null);
    setUploadProgress(0);
    setError(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedFile && !pendingFinalize) {
      setError("Chọn một file video trước khi đăng.");
      return;
    }

    setBusy(true);
    setError(null);

    let pending = pendingFinalize;

    try {
      if (!pending) {
        if (selectedFile.type && !selectedFile.type.startsWith("video/")) {
          throw new Error("File đã chọn không phải video.");
        }
        if (selectedFile.size > MAX_VIDEO_BYTES) {
          throw new Error("Video minh bạch tối đa 100 MiB.");
        }

        try {
          const localDuration = await readVideoDuration(selectedFile);
          if (localDuration > 60) {
            throw new Error("Video minh bạch tối đa 60 giây. Hãy chọn video ngắn hơn.");
          }
        } catch (durationError) {
          if (durationError.message?.includes("tối đa 60 giây")) throw durationError;
          // Codec/trình duyệt có thể không đọc được metadata. Backend vẫn verify duration
          // bằng metadata lấy server-side từ Cloudinary trước khi publish.
        }

        const session = await issueUploadSession({
          restaurantId: restaurant.id,
          purpose: "PROFILE_VIDEO",
          profileVideoType: type,
        });
        const asset = await uploadToCloudinary(selectedFile, session, {
          onProgress: setUploadProgress,
        });
        pending = { session, asset };
        setPendingFinalize(pending);
      }

      await uploadVideo(restaurant.id, {
        uploadSessionId: pending.session.uploadSessionId,
        version: pending.asset.version,
        responseSignature: pending.asset.responseSignature,
      });

      setType(VIDEO_TYPES[0].value);
      resetUploadState();
      setShowForm(false);
      reload();
      reloadDashboard();
    } catch (err) {
      const backendStatus = err.response?.status;
      const terminalSessionError = pending && [403, 404, 409, 422].includes(backendStatus);

      if (terminalSessionError) {
        setPendingFinalize(null);
        setUploadProgress(0);
        setError(
          err.response?.data?.message ??
            "Upload session không còn dùng được. Giữ nguyên file đã chọn và bấm Đăng video để tạo session mới/upload lại.",
        );
      } else if (pending?.asset?.responseSignature) {
        setError(
          "File đã upload lên Cloudinary nhưng bước xác minh/publish backend chưa hoàn tất. " +
            "Bấm Đăng video lần nữa để chỉ retry finalization, không upload lại file.",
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
        Trình duyệt upload trực tiếp lên Cloudinary bằng session có chữ ký do backend cấp. Backend xác minh
        asset với Cloudinary trước khi lưu. Video tối đa 100 MiB và 60 giây.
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
            <select value={type} onChange={handleTypeChange} disabled={busy}>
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
              required={!pendingFinalize}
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

          {pendingFinalize && (
            <p className="dash-videos__uploaded-note">
              File đã có trên Cloudinary. Lần bấm tiếp theo chỉ retry xác minh/publish backend.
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
            <button type="submit" disabled={busy}>
              {busy ? (uploadProgress < 100 ? `Đang tải ${uploadProgress}%…` : "Đang xác minh…") : "Đăng video"}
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
              <div className="dash-videos__row-main">
                <video
                  className="dash-videos__preview"
                  src={v.cloudinaryUrl}
                  poster={v.thumbnailUrl || undefined}
                  controls
                  preload="metadata"
                  playsInline
                >
                  Trình duyệt của bạn không hỗ trợ phát video HTML5.
                </video>
                <div className="dash-videos__row-meta">
                  <span className="dash-videos__row-type">
                    {VIDEO_TYPES.find((t) => t.value === v.type)?.label ?? v.type}
                  </span>
                  <span className="dash-videos__row-duration">{v.durationSeconds}s</span>
                  <a href={v.cloudinaryUrl} target="_blank" rel="noreferrer">
                    Mở video riêng ↗
                  </a>
                </div>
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
