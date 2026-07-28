import { api } from "./client";

// Backend chỉ trả 3 bằng chứng gần nhất (theo thiết kế, không phải bug) —
// đúng với yêu cầu "xem 3 cái gần nhất" của owner dashboard.
export function listRecentProofs(restaurantId) {
  return api.get(`/restaurants/${restaurantId}/recent-proofs`).then((r) => r.data);
}

// payload: { proofType, mediaUrl, cloudinaryPublicId, note? }
// KHÔNG gửi mediaKind — backend tự suy từ proofType (RECEIVING_VIDEO -> VIDEO, còn lại -> IMAGE)
export function createRecentProof(restaurantId, payload) {
  return api.post(`/restaurants/${restaurantId}/recent-proofs`, payload).then((r) => r.data);
}

export function deleteRecentProof(restaurantId, proofId) {
  return api.delete(`/restaurants/${restaurantId}/recent-proofs/${proofId}`).then((r) => r.data);
}
