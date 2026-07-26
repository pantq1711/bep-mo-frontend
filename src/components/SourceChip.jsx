import "./SourceChip.css";

const SOURCE_LABELS = {
  LOCAL_MARKET: "Chợ khu vực",
  WHOLESALE_MARKET: "Chợ đầu mối",
  DIRECT_FARM: "Trực tiếp từ trang trại",
  SUPPLIER_COMPANY: "Công ty cung ứng",
  SUPERMARKET: "Siêu thị",
  OTHER: "Khác",
};

export default function SourceChip({ source }) {
  return (
    <div className="source-chip">
      <span className="source-chip__name">{source.name}</span>
      <span className="source-chip__type">{SOURCE_LABELS[source.sourceType] ?? source.sourceType}</span>
    </div>
  );
}
