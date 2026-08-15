const VIDEO_METADATA_TIMEOUT_MS = 8_000;

export function readVideoDuration(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    let settled = false;

    function cleanup() {
      video.onloadedmetadata = null;
      video.onerror = null;
      URL.revokeObjectURL(url);
      video.removeAttribute("src");
      video.load();
    }

    function finish(callback, value) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      cleanup();
      callback(value);
    }

    const timeoutId = window.setTimeout(() => {
      // Browser metadata parsing is only a fast client-side guard. If it stalls,
      // let the trusted backend/Cloudinary verification decide the duration.
      finish(resolve, null);
    }, VIDEO_METADATA_TIMEOUT_MS);

    video.preload = "metadata";
    video.onloadedmetadata = () => {
      const duration = video.duration;

      if (!Number.isFinite(duration) || duration <= 0) {
        finish(reject, new Error("Không đọc được thời lượng video."));
        return;
      }
      finish(resolve, duration);
    };
    video.onerror = () => {
      finish(reject, new Error("Trình duyệt không đọc được metadata của video này."));
    };
    video.src = url;
  });
}

export function formatBytes(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return "";
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}
