import { api } from "./client";

// Chỉ trả video đang ACTIVE (backend không có endpoint owner-scope liệt kê cả
// video đã HIDDEN/REPLACED) — chấp nhận được vì mỗi type chỉ có 1 video ACTIVE,
// và video bị ẩn coi như đã "xong nhiệm vụ hiển thị".
export function listVideos(restaurantId) {
  return api.get(`/restaurants/${restaurantId}/videos`).then((r) => r.data);
}

// payload: { type, cloudinaryUrl, cloudinaryPublicId, thumbnailUrl?, durationSeconds, fileSizeBytes }
// Dashboard upload trực tiếp Cloudinary bằng unsigned preset trước, backend chỉ ghi metadata.
export function uploadVideo(restaurantId, payload) {
  return api.post(`/restaurants/${restaurantId}/videos`, payload).then((r) => r.data);
}

export function hideVideo(restaurantId, videoId) {
  return api.patch(`/restaurants/${restaurantId}/videos/${videoId}/hide`).then((r) => r.data);
}

export function deleteVideo(restaurantId, videoId) {
  return api.delete(`/restaurants/${restaurantId}/videos/${videoId}`).then((r) => r.data);
}
