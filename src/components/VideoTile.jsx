import "./VideoTile.css";

const TYPE_LABELS = {
  INGREDIENT_RECEIVING: "Nhận nguyên liệu",
  KITCHEN: "Khu bếp",
  HYGIENE: "Vệ sinh",
  PREP: "Sơ chế",
};

export default function VideoTile({ video }) {
  return (
    <article className="video-tile">
      <video
        className="video-tile__player"
        src={video.cloudinaryUrl}
        poster={video.thumbnailUrl || undefined}
        controls
        preload="metadata"
        playsInline
      >
        Trình duyệt của bạn không hỗ trợ phát video HTML5.
      </video>
      <div className="video-tile__meta">
        <span className="video-tile__label">{TYPE_LABELS[video.type] ?? video.type}</span>
        {video.durationSeconds && <span className="video-tile__duration">{video.durationSeconds}s</span>}
      </div>
      <a className="video-tile__external" href={video.cloudinaryUrl} target="_blank" rel="noreferrer">
        Mở video riêng ↗
      </a>
    </article>
  );
}
