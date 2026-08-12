import { api, refreshSession } from "./client";

const AUTH_REQUEST_CONFIG = { skipAuthRefresh: true };

export function register(email, password) {
  return api.post("/auth/register", { email, password }, AUTH_REQUEST_CONFIG).then((r) => r.data);
}

export function login(email, password) {
  return api.post("/auth/login", { email, password }, AUTH_REQUEST_CONFIG).then((r) => r.data);
}

export function refresh() {
  return refreshSession();
}

export function logout(refreshToken) {
  return api.post("/auth/logout", { refreshToken }, AUTH_REQUEST_CONFIG).then((r) => r.data);
}
