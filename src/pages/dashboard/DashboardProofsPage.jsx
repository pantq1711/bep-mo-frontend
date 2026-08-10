import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { uploadToCloudinary, isCloudinaryConfigured } from "../../api/cloudinary";
import { listRecentProofs, createRecentProof, deleteRecentProof } from "../../api/recentProofs";
import { formatBytes } from "../../utils/media";
import "./DashboardProofsPage.css";

const PROOF_TYPES = [
  { value: "INGREDIENT_PHOTO", label: "Ảnh nguyên liệu" },
  { value: "INVOICE", label: "Hoá đơn" },
  { value: "DELIVERY_NOTE", label: "Phiếu giao hàng" },
  { value: "PACKAGE_LABEL", label: "Nhãn bao bì" },
  { value: "RECEIVING_VIDEO", label: "Video nhận hàng" },
];

const EMPTY_FORM = { proofType: PROOF_TYPES[0].value, note: "" };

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
  const [uploadedAsset, setUploadedAsset] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  function reload() {
    listRecentProofs(restaurant.id).then(setProofs).catch(() => setError("Không tải được danh sách bằng chứng."));
  }

  useEffect(reload, [restaurant.id]);

  function resetUploadState() {
    setSelectedFile(null);
    setUploadedAsset(null);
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
    setUploadedAsset(null);
    setUploadProgress(0);
    setError(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedFile && !uploadedAsset) {
      setError("Chọn ảnh hoặc video bằng chứng trước khi đăng.");
      return;
    }

    setBusy(true);
    setError(null);

    let asset = uploadedAsset;

    try {
      const resourceType = expectedResourceType(form.proofType);

      if (!asset) {
        const expectedMimePrefix = `${resourceType}/`;
        if (selectedFile.type && !selectedFile.type.startsWith(expectedMimePrefix)) {
          throw new Error(
            resourceType === "video"
              ? "Loại bằng chứng này yêu cầu một file video."
              : "Loại bằng chứng này yêu cầu một file ảnh.",
          );
        }

        asset = await uploadToCloudinary(selectedFile, {
          resourceType,
          onProgress: setUploadProgress,
        });
        setUploadedAsset(asset);
      }

      if (asset.resourceType && asset.resourceType !== resourceType) {
        throw new Error(
          resourceType === "video"
            ? "Cloudinary không nhận file này là video."
            : "Cloudinary không nhận file này là ảnh.",
        );
      }

      await createRecentProof(restaurant.id, {
        proofType: form.proofType,
        mediaUrl: asset.secureUrl,
        cloudinaryPublicId: asset.publicId,
        note: form.note || null,
      });

      setForm(EMPTY_FORM);
      resetUploadState();
      setShowForm(false);
      reload();
      reloadDashboard(); // Freshness score có thể đổi
    } catch (err) {
      if (asset?.publicId && err.response) {
        setError(
          "File đã upload lên Cloudinary nhưng metadata chưa lưu được vào Bếp Mở. " +
            "Bấm Đăng lần nữa để thử lưu lại mà không upload lại file.",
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
        Chỉ hiện 3 bằng chứng gần nhất. File được tải trực tiếp lên Cloudinary; backend tự suy loại media
        từ loại bằng chứng.
      </div>

      {!isCloudinaryConfigured() && (
        <div className="dash-proofs__config-warning">
          Chưa cấu hình Cloudinary. Tạo unsigned upload preset rồi điền
          <code> VITE_CLOUDINARY_CLOUD_NAME </code> và
          <code> VITE_CLOUDINARY_UPLOAD_PRESET </code> trong file <code>.env</code>.
        </div>
      )}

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
              required={!uploadedAsset}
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

          {uploadedAsset && (
            <p className="dash-proofs__uploaded-note">
              File đã có trên Cloudinary. Nếu lần lưu metadata trước thất bại, bấm Đăng để thử lại.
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
            <button type="submit" disabled={busy || !isCloudinaryConfigured()}>
              {busy ? (uploadProgress < 100 ? `Đang tải ${uploadProgress}%…` : "Đang lưu…") : "Đăng"}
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
