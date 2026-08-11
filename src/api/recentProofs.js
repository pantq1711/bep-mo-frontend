import { api } from "./client";

// Backend chỉ trả 3 bằng chứng gần nhất (theo thiết kế, không phải bug).
export function listRecentProofs(restaurantId) {
  return api.get(`/restaurants/${restaurantId}/recent-proofs`).then((r) => r.data);
}

// payload: { uploadSessionId, version, responseSignature, note? }
// proofType/mediaKind/URL/public_id được bind hoặc verify ở backend.
export function createRecentProof(restaurantId, payload) {
  return api.post(`/restaurants/${restaurantId}/recent-proofs`, payload).then((r) => r.data);
}

export function deleteRecentProof(restaurantId, proofId) {
  return api.delete(`/restaurants/${restaurantId}/recent-proofs/${proofId}`).then((r) => r.data);
}
