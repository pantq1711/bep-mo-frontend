const CLOUDINARY_UPLOAD_TIMEOUT_MS = 180_000;

/**
 * Direct browser upload using a backend-issued signed capability.
 * The frontend never receives the Cloudinary API secret.
 */
export function uploadToCloudinary(file, uploadSession, { onProgress } = {}) {
  if (!file) {
    return Promise.reject(new Error("Chưa chọn file để upload."));
  }
  if (
    !uploadSession?.uploadUrl ||
    !uploadSession?.apiKey ||
    !uploadSession?.signature ||
    !uploadSession?.timestamp ||
    !uploadSession?.publicId
  ) {
    return Promise.reject(new Error("Upload session không hợp lệ hoặc thiếu chữ ký Cloudinary."));
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", uploadSession.apiKey);
  formData.append("timestamp", String(uploadSession.timestamp));
  formData.append("signature", uploadSession.signature);
  formData.append("public_id", uploadSession.publicId);
  formData.append("overwrite", String(Boolean(uploadSession.overwrite)));
  if (uploadSession.uploadPreset) {
    formData.append("upload_preset", uploadSession.uploadPreset);
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", uploadSession.uploadUrl);
    xhr.timeout = CLOUDINARY_UPLOAD_TIMEOUT_MS;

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

      if (!body?.public_id || !body?.version || !body?.signature) {
        reject(new Error("Cloudinary không trả đủ public_id/version/signature để finalize."));
        return;
      }
      if (body.public_id !== uploadSession.publicId) {
        reject(new Error("Cloudinary public_id không khớp upload session."));
        return;
      }
      if (body.resource_type && body.resource_type !== uploadSession.resourceType) {
        reject(new Error("Cloudinary resource_type không khớp upload session."));
        return;
      }

      if (typeof onProgress === "function") onProgress(100);

      resolve({
        publicId: body.public_id,
        version: Number(body.version),
        responseSignature: body.signature,
        resourceType: body.resource_type,
        secureUrl: body.secure_url,
        bytes: body.bytes,
        duration: body.duration,
        format: body.format,
        width: body.width,
        height: body.height,
      });
    });

    xhr.addEventListener("error", () => reject(new Error("Không kết nối được Cloudinary.")));
    xhr.addEventListener("timeout", () =>
      reject(new Error("Upload Cloudinary quá 180 giây. Vui lòng kiểm tra mạng và thử lại.")),
    );
    xhr.addEventListener("abort", () => reject(new Error("Upload Cloudinary đã bị huỷ.")));
    xhr.send(formData);
  });
}
