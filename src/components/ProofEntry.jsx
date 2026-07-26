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
  return (
    <div className="proof-entry">
      <span className="proof-entry__index">{String(index).padStart(2, "0")}</span>
      <div className="proof-entry__body">
        <span className="proof-entry__type">{PROOF_LABELS[proof.proofType] ?? proof.proofType}</span>
        {proof.note && <p className="proof-entry__note">{proof.note}</p>}
      </div>
      <span className="proof-entry__date">{formatDate(proof.uploadedAt)}</span>
    </div>
  );
}
