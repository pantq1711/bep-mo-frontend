import { api } from "./client";

export function listAdminRestaurants({ page = 0, size = 20 } = {}) {
  return api.get("/admin/restaurants", { params: { page, size } }).then((r) => r.data);
}

export function hideRestaurant(restaurantId) {
  return api.patch(`/admin/restaurants/${restaurantId}/hide`);
}

export function unhideRestaurant(restaurantId) {
  return api.patch(`/admin/restaurants/${restaurantId}/unhide`);
}
