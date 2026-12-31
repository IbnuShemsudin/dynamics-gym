import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { getMe, logoutRequest } from "../api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadingUserRef = useRef(false);

  const clearAuthStorage = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    localStorage.removeItem("member");
    localStorage.removeItem("memberId");
  }, []);

  const loadUser = useCallback(async () => {
    const accessToken = localStorage.getItem("accessToken");

    if (!accessToken) {
      setUser(null);
      setMember(null);
      setError(null);
      setLoading(false);
      return null;
    }

    if (loadingUserRef.current) {
      return null;
    }

    loadingUserRef.current = true;

    try {
      setLoading(true);
      setError(null);

      const response = await getMe();

      if (!response?.success) {
        throw new Error(
          response?.message || "Authentication failed."
        );
      }

      const responseData = response?.data || {};
      const currentUser =
        responseData?.user ||
        responseData?.data?.user ||
        responseData ||
        null;
      const currentMember =
        responseData?.member ||
        responseData?.data?.member ||
        null;

      if (!currentUser) {
        throw new Error(
          "User information was not returned by the server."
        );
      }

      setUser(currentUser);
      localStorage.setItem("user", JSON.stringify(currentUser));

      if (currentMember) {
        setMember(currentMember);
        localStorage.setItem("member", JSON.stringify(currentMember));

        const resolvedMemberId =
          currentMember?._id || currentMember?.id || null;

        if (resolvedMemberId) {
          localStorage.setItem("memberId", resolvedMemberId);
        }
      }

      setError(null);
      return currentUser;
    } catch (err) {
      const status = err?.response?.status;

      if (status === 401 || status === 403) {
        clearAuthStorage();
        setUser(null);
        setMember(null);
      }

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to authenticate."
      );

      return null;
    } finally {
      loadingUserRef.current = false;
      setLoading(false);
    }
  }, [clearAuthStorage]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const setAuthSession = useCallback(
    ({
      accessToken,
      refreshToken,
      user: loggedInUser,
      member: loggedInMember,
      memberId,
    } = {}) => {
      if (accessToken) {
        localStorage.setItem("accessToken", accessToken);
      }

      if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
      }

      if (loggedInUser) {
        localStorage.setItem("user", JSON.stringify(loggedInUser));
        setUser(loggedInUser);
      }

      if (loggedInMember) {
        localStorage.setItem("member", JSON.stringify(loggedInMember));
        setMember(loggedInMember);
      }

      const resolvedMemberId =
        memberId ||
        loggedInMember?._id ||
        loggedInMember?.id ||
        null;

      if (resolvedMemberId) {
        localStorage.setItem("memberId", resolvedMemberId);
      }

      setError(null);

      return {
        user: loggedInUser || null,
        member: loggedInMember || null,
        memberId: resolvedMemberId,
        accessToken:
          accessToken || localStorage.getItem("accessToken"),
      };
    },
    []
  );

  const setMemberSession = useCallback((memberData) => {
    if (!memberData) {
      return;
    }

    setMember(memberData);
    localStorage.setItem("member", JSON.stringify(memberData));

    const resolvedMemberId =
      memberData?._id || memberData?.id || null;

    if (resolvedMemberId) {
      localStorage.setItem("memberId", resolvedMemberId);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem("accessToken")) {
        await logoutRequest();
      }
    } catch {
      // Clear local session even if the server request fails.
    } finally {
      clearAuthStorage();
      setUser(null);
      setMember(null);
      setError(null);
    }
  }, [clearAuthStorage]);

  const isAuthenticated = Boolean(user);
  const role = user?.role || null;
  const memberId =
    member?._id ||
    member?.id ||
    localStorage.getItem("memberId") ||
    null;

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        member,
        setMember,
        memberId,
        isAuthenticated,
        role,
        loading,
        error,
        setAuthSession,
        setMemberSession,
        logout,
        loadUser,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
