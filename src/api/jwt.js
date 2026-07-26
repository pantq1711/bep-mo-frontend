// Decode phần payload của JWT (base64url) — KHÔNG verify chữ ký ở đây.
// Chỉ dùng để hiển thị UI (email/role/userId), backend vẫn là nơi enforce quyền thật
// qua Spring Security. Không bao giờ tin dữ liệu này cho quyết định bảo mật ở client.
export function decodeJwtPayload(token) {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}
