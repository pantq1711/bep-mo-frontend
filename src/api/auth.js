import { api } from "./client";

export function register(email, password) {
  return api.post("/auth/register", { email, password }).then((r) => r.data);
}

export function login(email, password) {
  return api.post("/auth/login", { email, password }).then((r) => r.data);
}

export function refresh(refreshToken) {
  return api.post("/auth/refresh", { refreshToken }).then((r) => r.data);
}

export function logout(refreshToken) {
  return api.post("/auth/logout", { refreshToken }).then((r) => r.data);
}
