import { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";
import { decodeJwtPayload } from "../api/jwt";
import { getRefreshToken, setAccessToken, setRefreshToken, clearTokens } from "../api/tokenStore";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { userId, email, role } | null
  const [initializing, setInitializing] = useState(true);

  // Lúc app mở lại (F5), access token trong memory đã mất — nếu còn refresh token
  // trong localStorage thì âm thầm xin access token mới, không bắt user đăng nhập lại.
  useEffect(() => {
    const existingRefreshToken = getRefreshToken();
    if (!existingRefreshToken) {
      setInitializing(false);
      return;
    }

    authApi
      .refresh()
      .then((data) => applyAuthResponse(data))
      .catch(() => {
        clearTokens();
        setUser(null);
      })
      .finally(() => setInitializing(false));
  }, []);

  function applyAuthResponse(data) {
    setAccessToken(data.accessToken);
    setRefreshToken(data.refreshToken);
    const claims = decodeJwtPayload(data.accessToken);
    setUser(claims ? { userId: claims.sub, email: claims.email, role: claims.role } : null);
  }

  async function login(email, password) {
    const data = await authApi.login(email, password);
    applyAuthResponse(data);
  }

  async function register(email, password) {
    const data = await authApi.register(email, password);
    applyAuthResponse(data);
  }

  async function logout() {
    const token = getRefreshToken();
    try {
      if (token) await authApi.logout(token);
    } finally {
      clearTokens();
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, initializing, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải dùng trong AuthProvider");
  return ctx;
}
