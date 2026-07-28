import { api } from "./client";

export function listIngredientSources(restaurantId) {
  return api.get(`/restaurants/${restaurantId}/ingredient-sources`).then((r) => r.data);
}

export function createIngredientSource(restaurantId, payload) {
  return api.post(`/restaurants/${restaurantId}/ingredient-sources`, payload).then((r) => r.data);
}

export function updateIngredientSource(restaurantId, sourceId, payload) {
  return api
    .put(`/restaurants/${restaurantId}/ingredient-sources/${sourceId}`, payload)
    .then((r) => r.data);
}

export function deleteIngredientSource(restaurantId, sourceId) {
  return api.delete(`/restaurants/${restaurantId}/ingredient-sources/${sourceId}`).then((r) => r.data);
}
