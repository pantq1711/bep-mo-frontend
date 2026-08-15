import axios from "axios";
import { getAccessToken, getRefreshToken, setAccessToken, setRefreshToken, clearTokens } from "./tokenStore";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";
const BACKEND_TIMEOUT_MS = 30_000;

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: BACKEND_TIMEOUT_MS,
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Một refresh flight dùng chung cho cả app bootstrap (AuthProvider) và interceptor.
// Điều này đặc biệt quan trọng vì React StrictMode có thể chạy effect bootstrap hai
// lần trong dev; refresh-token rotation sẽ coi request thứ hai dùng token cũ là reuse.
let refreshPromise = null;

async function performRefresh() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error("No refresh token");

  // Dùng axios trần (không qua interceptor của "api") để tránh đệ quy vô hạn
  const { data } = await axios.post(
    `${BASE_URL}/auth/refresh`,
    { refreshToken },
    { timeout: BACKEND_TIMEOUT_MS },
  );
  setAccessToken(data.accessToken);
  setRefreshToken(data.refreshToken); // rotation — refresh token cũ đã bị revoke ở backend
  return data;
}

export function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original?.skipAuthRefresh &&
      getRefreshToken()
    ) {
      original._retry = true;
      try {
        const data = await refreshSession();
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        clearTokens();
        window.location.href = "/login";
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);
