import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authService, gymService, tokenStorage } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    try {
      const token = await tokenStorage.get();
      if (!token) {
        setUser(null);
        setDashboard(null);
        return;
      }

      const meRes = await authService.getMe();
      if (meRes?.success && meRes.data) {
        setUser(meRes.data);
        try {
          const dashRes = await gymService.getMyDashboard();
          if (dashRes?.success) setDashboard(dashRes.data);
        } catch {
          setDashboard(null);
        }
      } else {
        await tokenStorage.remove();
        setUser(null);
      }
    } catch {
      await tokenStorage.remove();
      setUser(null);
      setDashboard(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = useCallback(async (email, password) => {
    const res = await authService.login(email.trim().toLowerCase(), password);
    if (!res?.success || !res?.data?.accessToken) {
      throw new Error(res?.message || "Invalid email or password.");
    }

    await tokenStorage.set(res.data.accessToken);
    setUser(res.data.user);

    try {
      const dashRes = await gymService.getMyDashboard();
      if (dashRes?.success) setDashboard(dashRes.data);
    } catch {
      setDashboard(null);
    }

    return res.data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await authService.register({
      ...payload,
      email: payload.email.trim().toLowerCase(),
    });
    if (!res?.success || !res?.data?.accessToken) {
      throw new Error(res?.message || "Unable to create account.");
    }

    await tokenStorage.set(res.data.accessToken);
    setUser(res.data.user);

    try {
      const dashRes = await gymService.getMyDashboard();
      if (dashRes?.success) setDashboard(dashRes.data);
    } catch {
      setDashboard(null);
    }

    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if backend is unreachable
    } finally {
      await tokenStorage.remove();
      setUser(null);
      setDashboard(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        dashboard,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refresh: loadSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
