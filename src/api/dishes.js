import { api } from "./client";

// Owner gửi availableOnly=false rõ ràng để quản lý cả món đang ẩn;
// public API mặc định chỉ trả món đang bán.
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
