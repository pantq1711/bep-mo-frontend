import "./ProofEntry.css";

const PROOF_LABELS = {
  INGREDIENT_PHOTO: "Ảnh nguyên liệu",
  INVOICE: "Hóa đơn",
  DELIVERY_NOTE: "Phiếu giao hàng",
  PACKAGE_LABEL: "Nhãn bao bì",
  RECEIVING_VIDEO: "Video nhận hàng",
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export default function ProofEntry({ index, proof }) {
  const label = PROOF_LABELS[proof.proofType] ?? proof.proofType;

  return (
    <article className="proof-entry">
      <span className="proof-entry__index">{String(index).padStart(2, "0")}</span>
      <div className="proof-entry__body">
        <div className="proof-entry__media">
          {proof.mediaKind === "VIDEO" ? (
            <video src={proof.mediaUrl} controls preload="metadata" playsInline>
              Trình duyệt của bạn không hỗ trợ phát video HTML5.
            </video>
          ) : (
            <img src={proof.mediaUrl} alt={label} loading="lazy" />
          )}
        </div>
        <span className="proof-entry__type">{label}</span>
        {proof.note && <p className="proof-entry__note">{proof.note}</p>}
        <a className="proof-entry__external" href={proof.mediaUrl} target="_blank" rel="noreferrer">
          Mở media riêng ↗
        </a>
      </div>
      <span className="proof-entry__date">{formatDate(proof.uploadedAt)}</span>
    </article>
  );
}
