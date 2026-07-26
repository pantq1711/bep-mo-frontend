import "./VideoTile.css";

const TYPE_LABELS = {
  INGREDIENT_RECEIVING: "Nhận nguyên liệu",
  KITCHEN: "Khu bếp",
  HYGIENE: "Vệ sinh",
  PREP: "Sơ chế",
};

export default function VideoTile({ video }) {
  return (
    <a className="video-tile" href={video.cloudinaryUrl} target="_blank" rel="noreferrer">
      <div className="video-tile__thumb">
        {video.thumbnailUrl ? <img src={video.thumbnailUrl} alt="" /> : <span className="video-tile__play">▶</span>}
      </div>
      <span className="video-tile__label">{TYPE_LABELS[video.type] ?? video.type}</span>
    </a>
  );
}
