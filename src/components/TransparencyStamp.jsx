import "./TransparencyStamp.css";

// Điểm minh bạch chỉ phản ánh mức độ quán CHỦ ĐỘNG công khai thông tin —
// không xác nhận đạt chuẩn VSATTP. Cố tình trình bày như con dấu (không phải
// progress bar/donut chart) để tránh gây hiểu lầm đây là "chứng nhận đạt chuẩn".
export default function TransparencyStamp({ score, maxScore = 100, size = "md" }) {
  const tier = score >= 70 ? "verified" : score >= 40 ? "partial" : "low";
  const label = tier === "verified" ? "Minh bạch tốt" : tier === "partial" ? "Minh bạch một phần" : "Ít thông tin";

  return (
    <div className={`stamp stamp--${tier} stamp--${size}`} role="img" aria-label={`Điểm minh bạch ${score}/${maxScore}: ${label}`}>
      <div className="stamp__ring">
        <span className="stamp__score">{score}</span>
        <span className="stamp__max">/{maxScore}</span>
      </div>
      <span className="stamp__label">{label}</span>
    </div>
  );
}
