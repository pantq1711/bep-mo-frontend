const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();

export function isCloudinaryConfigured() {
  return Boolean(CLOUD_NAME && UPLOAD_PRESET);
}

export function cloudinaryConfigMessage() {
  return "Thiếu VITE_CLOUDINARY_CLOUD_NAME hoặc VITE_CLOUDINARY_UPLOAD_PRESET trong file .env.";
}

/**
 * Upload trực tiếp từ browser lên Cloudinary bằng unsigned upload preset.
 * Không dùng API secret ở frontend. Backend Bếp Mở chỉ nhận metadata sau khi upload xong.
 */
export function uploadToCloudinary(file, { resourceType = "auto", onProgress } = {}) {
  if (!file) {
    return Promise.reject(new Error("Chưa chọn file để upload."));
  }

  if (!isCloudinaryConfigured()) {
    return Promise.reject(new Error(cloudinaryConfigMessage()));
  }

  if (!["auto", "image", "video"].includes(resourceType)) {
    return Promise.reject(new Error("Cloudinary resource type không hợp lệ."));
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUD_NAME)}/${resourceType}/upload`;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);

    xhr.upload.addEventListener("progress", (event) => {
      if (!event.lengthComputable || typeof onProgress !== "function") return;
      onProgress(Math.round((event.loaded / event.total) * 100));
    });

    xhr.addEventListener("load", () => {
      let body = null;
      try {
        body = JSON.parse(xhr.responseText || "{}");
      } catch {
        body = null;
      }

      if (xhr.status < 200 || xhr.status >= 300) {
        const message = body?.error?.message || `Cloudinary upload thất bại (HTTP ${xhr.status}).`;
        reject(new Error(message));
        return;
      }

      if (!body?.secure_url || !body?.public_id) {
        reject(new Error("Cloudinary không trả đủ secure_url/public_id."));
        return;
      }

      if (typeof onProgress === "function") onProgress(100);

      resolve({
        secureUrl: body.secure_url,
        publicId: body.public_id,
        resourceType: body.resource_type,
        bytes: body.bytes,
        duration: body.duration,
        format: body.format,
        width: body.width,
        height: body.height,
      });
    });

    xhr.addEventListener("error", () => reject(new Error("Không kết nối được Cloudinary.")));
    xhr.addEventListener("abort", () => reject(new Error("Upload Cloudinary đã bị huỷ.")));
    xhr.send(formData);
  });
}
