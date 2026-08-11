import { api } from "./client";

// Chỉ trả video đang ACTIVE (backend không có endpoint owner-scope liệt kê cả
// video đã HIDDEN/REPLACED) — chấp nhận được vì mỗi type chỉ có 1 video ACTIVE.
export function listVideos(restaurantId) {
  return api.get(`/restaurants/${restaurantId}/videos`).then((r) => r.data);
}

// payload: { uploadSessionId, version, responseSignature }
// Type/URL/public_id/size/duration được bind hoặc verify ở backend, không nhận từ client.
export function uploadVideo(restaurantId, payload) {
  return api.post(`/restaurants/${restaurantId}/videos`, payload).then((r) => r.data);
}

export function hideVideo(restaurantId, videoId) {
  return api.patch(`/restaurants/${restaurantId}/videos/${videoId}/hide`).then((r) => r.data);
}

export function deleteVideo(restaurantId, videoId) {
  return api.delete(`/restaurants/${restaurantId}/videos/${videoId}`).then((r) => r.data);
}
