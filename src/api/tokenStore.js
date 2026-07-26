// Access token (TTL 15 phút) chỉ giữ trong biến module — mất khi reload trang,
// nhưng đó là đánh đổi chấp nhận được: refresh token trong localStorage sẽ tự
// xin access token mới lúc app khởi động lại (xem AuthContext).
// Refresh token PHẢI có chỗ lưu bền để sống sót qua reload — localStorage là lựa
// chọn thực tế duy nhất ở đây vì backend trả token qua response body, không set cookie.

const REFRESH_TOKEN_KEY = "bepmo_refresh_token";

let accessToken = null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token) {
  accessToken = token;
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setRefreshToken(token) {
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function clearTokens() {
  accessToken = null;
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}
