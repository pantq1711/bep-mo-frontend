import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { issueUploadSession } from "../../api/mediaUploads";
import { uploadToCloudinary } from "../../api/cloudinary";
import { listRecentProofs, createRecentProof, deleteRecentProof } from "../../api/recentProofs";
import { formatBytes, readVideoDuration } from "../../utils/media";
import "./DashboardProofsPage.css";

const PROOF_TYPES = [
  { value: "INGREDIENT_PHOTO", label: "Ảnh nguyên liệu" },
  { value: "INVOICE", label: "Hoá đơn" },
  { value: "DELIVERY_NOTE", label: "Phiếu giao hàng" },
  { value: "PACKAGE_LABEL", label: "Nhãn bao bì" },
  { value: "RECEIVING_VIDEO", label: "Video nhận hàng" },
];

const EMPTY_FORM = { proofType: PROOF_TYPES[0].value, note: "" };
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

function expectedResourceType(proofType) {
  return proofType === "RECEIVING_VIDEO" ? "video" : "image";
}

export default function DashboardProofsPage() {
  const { restaurant, reload: reloadDashboard } = useOutletContext();
  const fileInputRef = useRef(null);
  const [proofs, setProofs] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedFile, setSelectedFile] = useState(null);
  const [pendingFinalize, setPendingFinalize] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  function reload() {
    listRecentProofs(restaurant.id).then(setProofs).catch(() => setError("Không tải được danh sách bằng chứng."));
  }

  useEffect(reload, [restaurant.id]);

  function resetUploadState() {
    setSelectedFile(null);
    setPendingFinalize(null);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleProofTypeChange(e) {
    setForm((f) => ({ ...f, proofType: e.target.value }));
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
      setError("Chọn ảnh hoặc video bằng chứng trước khi đăng.");
      return;
    }

    setBusy(true);
    setError(null);
    let pending = pendingFinalize;

    try {
      const resourceType = expectedResourceType(form.proofType);

      if (!pending) {
        const expectedMimePrefix = `${resourceType}/`;
        if (selectedFile.type && !selectedFile.type.startsWith(expectedMimePrefix)) {
          throw new Error(
            resourceType === "video"
              ? "Loại bằng chứng này yêu cầu một file video."
              : "Loại bằng chứng này yêu cầu một file ảnh.",
          );
        }

        const maxBytes = resourceType === "video" ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
        if (selectedFile.size > maxBytes) {
          throw new Error(resourceType === "video" ? "Video tối đa 100 MiB." : "Ảnh tối đa 10 MiB.");
        }

        if (resourceType === "video") {
          try {
            const localDuration = await readVideoDuration(selectedFile);
            if (localDuration > 60) {
              throw new Error("Video nhận hàng tối đa 60 giây.");
            }
          } catch (durationError) {
            if (durationError.message?.includes("tối đa 60 giây")) throw durationError;
          }
        }

        const session = await issueUploadSession({
          restaurantId: restaurant.id,
          purpose: "RECENT_PROOF",
          recentProofType: form.proofType,
        });
        const asset = await uploadToCloudinary(selectedFile, session, {
          onProgress: setUploadProgress,
        });
        pending = { session, asset };
        setPendingFinalize(pending);
      }

      await createRecentProof(restaurant.id, {
        uploadSessionId: pending.session.uploadSessionId,
        version: pending.asset.version,
        responseSignature: pending.asset.responseSignature,
        note: form.note || null,
      });

      setForm(EMPTY_FORM);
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
            "Upload session không còn dùng được. Giữ nguyên file đã chọn và bấm Đăng để tạo session mới/upload lại.",
        );
      } else if (pending?.asset?.responseSignature) {
        setError(
          "File đã upload lên Cloudinary nhưng bước xác minh/publish backend chưa hoàn tất. " +
            "Bấm Đăng lần nữa để chỉ retry finalization, không upload lại file.",
        );
      } else {
        setError(err.response?.data?.message ?? err.message ?? "Không lưu được bằng chứng.");
      }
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

  const resourceType = expectedResourceType(form.proofType);

  return (
    <section className="dash-proofs">
      <div className="dash-proofs__note">
        Chỉ hiện 3 bằng chứng gần nhất. File upload trực tiếp lên Cloudinary bằng signed session;
        backend tự bind loại proof/media và xác minh metadata trước khi publish.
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
            <select value={form.proofType} onChange={handleProofTypeChange} disabled={busy}>
              {PROOF_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          <label className="dash-proofs__form-full">
            <span>{resourceType === "video" ? "Chọn video nhận hàng" : "Chọn ảnh bằng chứng"}</span>
            <input
              ref={fileInputRef}
              required={!pendingFinalize}
              type="file"
              accept={resourceType === "video" ? "video/*" : "image/*"}
              onChange={handleFileChange}
              disabled={busy}
            />
          </label>

          {selectedFile && (
            <p className="dash-proofs__file-info">
              {selectedFile.name} · {formatBytes(selectedFile.size)}
            </p>
          )}

          {pendingFinalize && (
            <p className="dash-proofs__uploaded-note">
              File đã có trên Cloudinary. Lần bấm tiếp theo chỉ retry xác minh/publish backend.
            </p>
          )}

          {busy && uploadProgress > 0 && uploadProgress < 100 && (
            <div className="dash-proofs__progress">
              <progress max="100" value={uploadProgress} />
              <span>{uploadProgress}%</span>
            </div>
          )}

          <label className="dash-proofs__form-full">
            <span>Ghi chú</span>
            <textarea
              rows={2}
              maxLength={500}
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              disabled={busy}
            />
          </label>

          <div className="dash-proofs__form-actions">
            <button type="submit" disabled={busy}>
              {busy ? (uploadProgress < 100 ? `Đang tải ${uploadProgress}%…` : "Đang xác minh…") : "Đăng"}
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
              <div className="dash-proofs__row-media">
                {p.mediaKind === "VIDEO" ? (
                  <video src={p.mediaUrl} controls preload="metadata" playsInline />
                ) : (
                  <img src={p.mediaUrl} alt={PROOF_TYPES.find((t) => t.value === p.proofType)?.label ?? "Bằng chứng"} />
                )}
              </div>
              <div className="dash-proofs__row-content">
                <span className="dash-proofs__row-type">
                  {PROOF_TYPES.find((t) => t.value === p.proofType)?.label ?? p.proofType}
                </span>
                <span className="dash-proofs__row-date">
                  {new Date(p.uploadedAt).toLocaleDateString("vi-VN")}
                </span>
                {p.note && <span className="dash-proofs__row-note">{p.note}</span>}
                <a href={p.mediaUrl} target="_blank" rel="noreferrer">Mở media riêng ↗</a>
              </div>
              <button onClick={() => handleDelete(p)}>Xoá</button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
