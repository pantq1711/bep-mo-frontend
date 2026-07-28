import { api } from "./client";

// availableOnly=false mặc định — owner cần thấy cả món đang ẩn (isAvailable=false)
// để quản lý, khác với trang public (RestaurantProfilePage) chỉ hiện món đang bán.
export function listDishesForOwner(restaurantId) {
  return api
    .get(`/restaurants/${restaurantId}/dishes`, { params: { availableOnly: false } })
    .then((r) => r.data);
}

export function createDish(restaurantId, payload) {
  return api.post(`/restaurants/${restaurantId}/dishes`, payload).then((r) => r.data);
}

export function updateDish(restaurantId, dishId, payload) {
  return api.put(`/restaurants/${restaurantId}/dishes/${dishId}`, payload).then((r) => r.data);
}

export function setDishAvailability(restaurantId, dishId, isAvailable) {
  return api
    .patch(`/restaurants/${restaurantId}/dishes/${dishId}/availability`, { isAvailable })
    .then((r) => r.data);
}

export function deleteDish(restaurantId, dishId) {
  return api.delete(`/restaurants/${restaurantId}/dishes/${dishId}`).then((r) => r.data);
}
