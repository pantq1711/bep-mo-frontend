const ERROR_META_KEYS = new Set(["status", "error", "message", "timestamp"]);

export function getHttpStatus(error) {
  return error?.response?.status ?? null;
}

/**
 * Backend currently has two error shapes:
 * 1) ErrorResponse: { status, error, message, timestamp }
 * 2) Bean-validation 400: { fieldName: "validation message", ... }
 *
 * Keep the frontend tolerant of both shapes so validation details are not lost.
 */
export function getApiErrorMessage(error, fallback = "Yêu cầu thất bại. Vui lòng thử lại.") {
  const data = error?.response?.data;

  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message.trim();
  }

  if (data && typeof data === "object" && !Array.isArray(data)) {
    const fieldErrors = Object.entries(data)
      .filter(([key, value]) => !ERROR_META_KEYS.has(key) && typeof value === "string" && value.trim())
      .map(([field, message]) => `${field}: ${message.trim()}`);

    if (fieldErrors.length > 0) {
      return fieldErrors.join(" · ");
    }
  }

  if (typeof data === "string" && data.trim()) {
    return data.trim();
  }

  if (error?.code === "ECONNABORTED") {
    return "Yêu cầu quá thời gian chờ. Vui lòng kiểm tra kết nối và thử lại.";
  }

  if (!error?.response && typeof error?.message === "string" && error.message.trim()) {
    return error.message.trim();
  }

  return fallback;
}

export function getMediaFinalizeErrorMessage(error, actionLabel) {
  const status = getHttpStatus(error);

  if (status === 503 || status === 502) {
    return `Cloudinary đang xử lý hoặc tạm thời chưa trả đủ metadata. ${actionLabel} để thử xác minh lại; file sẽ không upload lại.`;
  }

  if (status === 500) {
    return `Backend gặp lỗi tạm thời khi xác minh/publish. ${actionLabel} để thử finalization lại; file sẽ không upload lại.`;
  }

  if (status === 400) {
    return getApiErrorMessage(
      error,
      "Dữ liệu finalization không hợp lệ. File vẫn được giữ để kiểm tra, không tự upload lại.",
    );
  }

  return getApiErrorMessage(
    error,
    `File đã upload lên Cloudinary nhưng bước xác minh/publish chưa hoàn tất. ${actionLabel} để chỉ retry finalization, không upload lại file.`,
  );
}
