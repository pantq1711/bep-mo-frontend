import { api } from "./client";

export function listRestaurants(page = 0, size = 20) {
  return api.get("/restaurants", { params: { page, size } }).then((r) => r.data);
}

export function getRestaurant(id) {
  return api.get(`/restaurants/${id}`).then((r) => r.data);
}

export function listDishes(restaurantId) {
  return api.get(`/restaurants/${restaurantId}/dishes`, { params: { availableOnly: true } }).then((r) => r.data);
}

export function listVideos(restaurantId) {
  return api.get(`/restaurants/${restaurantId}/videos`).then((r) => r.data);
}

export function listIngredientSources(restaurantId) {
  return api.get(`/restaurants/${restaurantId}/ingredient-sources`).then((r) => r.data);
}

export function listRecentProofs(restaurantId) {
  return api.get(`/restaurants/${restaurantId}/recent-proofs`).then((r) => r.data);
}

export function getTransparencyScore(restaurantId) {
  return api.get(`/restaurants/${restaurantId}/transparency-score`).then((r) => r.data);
}

export function createRestaurant(payload) {
  return api.post("/restaurants", payload).then((r) => r.data);
}

export function updateRestaurant(id, payload) {
  return api.put(`/restaurants/${id}`, payload).then((r) => r.data);
}

// Owner tra quán của chính mình. 404 nghĩa là chưa tạo hồ sơ — không phải lỗi,
// caller (DashboardLayout) tự xử lý case này để điều hướng sang trang tạo quán.
export function getMyRestaurant() {
  return api.get("/restaurants/me").then((r) => r.data);
}
