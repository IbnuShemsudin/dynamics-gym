import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { getMe } from "../api/authApi";

const AuthContext =
  createContext(null);

export const AuthProvider = ({
  children,
}) => {
  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(null);

  const loadingUserRef =
    useRef(false);

  /*
  |--------------------------------------------------------------------------
  | LOAD CURRENT USER
  |--------------------------------------------------------------------------
  */

  const loadUser =
    useCallback(async () => {
      const token =
        localStorage.getItem(
          "accessToken"
        );

      console.log(
        "ACCESS TOKEN EXISTS:",
        Boolean(token)
      );

      /*
      |--------------------------------------------------------------------------
      | NO TOKEN
      |--------------------------------------------------------------------------
      */

      if (!token) {
        setUser(null);
        setError(null);
        setLoading(false);

        return null;
      }

      /*
      |--------------------------------------------------------------------------
      | PREVENT DUPLICATE REQUEST
      |--------------------------------------------------------------------------
      */

      if (
        loadingUserRef.current
      ) {
        console.log(
          "AUTH CHECK ALREADY RUNNING..."
        );

        return null;
      }

      loadingUserRef.current = true;

      try {
        setLoading(true);
        setError(null);

        console.log(
          "CALLING /auth/me..."
        );

        const response =
          await getMe();

        console.log(
          "FULL /ME RESPONSE:",
          JSON.stringify(
            response,
            null,
            2
          )
        );

        if (!response?.success) {
          throw new Error(
            response?.message ||
              "Authentication failed."
          );
        }

        /*
        |--------------------------------------------------------------------------
        | SUPPORT BOTH RESPONSE FORMATS
        |--------------------------------------------------------------------------
        */

        const currentUser =
          response?.data?.user ||
          response?.data ||
          null;

        if (!currentUser) {
          throw new Error(
            "User information was not returned by the server."
          );
        }

        console.log(
          "USER FOUND:",
          currentUser
        );

        console.log(
          "USER ROLE:",
          currentUser?.role
        );

        /*
        |--------------------------------------------------------------------------
        | SAVE USER
        |--------------------------------------------------------------------------
        */

        setUser(currentUser);

        localStorage.setItem(
          "user",
          JSON.stringify(
            currentUser
          )
        );

        setError(null);

        return currentUser;
      } catch (err) {
        console.error(
          "ME REQUEST ERROR:",
          err
        );

        console.error(
          "ME SERVER RESPONSE:",
          err?.response?.data
        );

        const status =
          err?.response?.status;

        /*
        |--------------------------------------------------------------------------
        | INVALID TOKEN
        |--------------------------------------------------------------------------
        */

        if (
          status === 401 ||
          status === 403
        ) {
          console.log(
            "AUTH TOKEN INVALID. CLEARING SESSION..."
          );

          localStorage.removeItem(
            "accessToken"
          );

          localStorage.removeItem(
            "refreshToken"
          );

          localStorage.removeItem(
            "user"
          );

          setUser(null);
        }

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to authenticate."
        );

        return null;
      } finally {
        loadingUserRef.current =
          false;

        setLoading(false);
      }
    }, []);

  /*
  |--------------------------------------------------------------------------
  | INITIAL AUTH CHECK
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  /*
  |--------------------------------------------------------------------------
  | SET AUTH SESSION
  |--------------------------------------------------------------------------
  */

  const setAuthSession =
    useCallback(
      ({
        accessToken,
        refreshToken,
        user: loggedInUser,
      }) => {
        /*
        |--------------------------------------------------------------------------
        | ACCESS TOKEN
        |--------------------------------------------------------------------------
        */

        if (accessToken) {
          localStorage.setItem(
            "accessToken",
            accessToken
          );
        }

        /*
        |--------------------------------------------------------------------------
        | REFRESH TOKEN
        |--------------------------------------------------------------------------
        */

        if (refreshToken) {
          localStorage.setItem(
            "refreshToken",
            refreshToken
          );
        }

        /*
        |--------------------------------------------------------------------------
        | USER
        |--------------------------------------------------------------------------
        */

        if (loggedInUser) {
          localStorage.setItem(
            "user",
            JSON.stringify(
              loggedInUser
            )
          );

          setUser(
            loggedInUser
          );
        }

        setError(null);
      },
      []
    );

  /*
  |--------------------------------------------------------------------------
  | LOGOUT
  |--------------------------------------------------------------------------
  */

  const logout =
    useCallback(() => {
      console.log(
        "LOGGING OUT..."
      );

      localStorage.removeItem(
        "accessToken"
      );

      localStorage.removeItem(
        "refreshToken"
      );

      localStorage.removeItem(
        "user"
      );

      setUser(null);
      setError(null);
    }, []);

  /*
  |--------------------------------------------------------------------------
  | AUTH STATE
  |--------------------------------------------------------------------------
  */

  const isAuthenticated =
    Boolean(user);

  const role =
    user?.role || null;

  /*
  |--------------------------------------------------------------------------
  | PROVIDER
  |--------------------------------------------------------------------------
  */

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,

        isAuthenticated,
        role,

        loading,

        error,

        setAuthSession,

        logout,

        loadUser,
        refreshUser:
          loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/*
|--------------------------------------------------------------------------
| USE AUTH
|--------------------------------------------------------------------------
*/

export const useAuth =
  () => {
    const context =
      useContext(
        AuthContext
      );

    if (!context) {
      throw new Error(
        "useAuth must be used inside AuthProvider"
      );
    }

    return context;
  };