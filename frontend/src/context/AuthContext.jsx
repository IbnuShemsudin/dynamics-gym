import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { getMe } from "../api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [member, setMember] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadingUserRef = useRef(false);

  /*
  |--------------------------------------------------------------------------
  | LOAD CURRENT USER
  |--------------------------------------------------------------------------
  */

  const loadUser = useCallback(async () => {
    const accessToken = localStorage.getItem("accessToken");

    console.log(
      "ACCESS TOKEN EXISTS:",
      Boolean(accessToken)
    );

    /*
    |--------------------------------------------------------------------------
    | NO TOKEN
    |--------------------------------------------------------------------------
    */

    if (!accessToken) {
      setUser(null);
      setMember(null);
      setError(null);
      setLoading(false);

      return null;
    }

    /*
    |--------------------------------------------------------------------------
    | PREVENT DUPLICATE REQUESTS
    |--------------------------------------------------------------------------
    */

    if (loadingUserRef.current) {
      console.log(
        "AUTH CHECK ALREADY RUNNING..."
      );

      return null;
    }

    loadingUserRef.current = true;

    try {
      setLoading(true);
      setError(null);

      console.log("CALLING /auth/me...");

      const response = await getMe();

      console.log(
        "FULL /ME RESPONSE:",
        JSON.stringify(response, null, 2)
      );

      /*
      |--------------------------------------------------------------------------
      | CHECK RESPONSE
      |--------------------------------------------------------------------------
      */

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Authentication failed."
        );
      }

      /*
      |--------------------------------------------------------------------------
      | SUPPORT MULTIPLE BACKEND RESPONSE FORMATS
      |--------------------------------------------------------------------------
      |
      | Possible:
      |
      | {
      |   success: true,
      |   data: {
      |     user: {...},
      |     member: {...}
      |   }
      | }
      |
      | OR:
      |
      | {
      |   success: true,
      |   data: {
      |     user: {...}
      |   }
      | }
      |
      | OR:
      |
      | {
      |   success: true,
      |   data: {...user}
      | }
      |
      */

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

      console.log(
        "AUTHENTICATED USER:",
        currentUser
      );

      console.log(
        "AUTHENTICATED MEMBER:",
        currentMember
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
        JSON.stringify(currentUser)
      );

      /*
      |--------------------------------------------------------------------------
      | SAVE MEMBER
      |--------------------------------------------------------------------------
      */

      if (currentMember) {
        setMember(currentMember);

        localStorage.setItem(
          "member",
          JSON.stringify(currentMember)
        );

        const memberId =
          currentMember?._id ||
          currentMember?.id ||
          null;

        if (memberId) {
          localStorage.setItem(
            "memberId",
            memberId
          );
        }
      }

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
  | CLEAR AUTH STORAGE
  |--------------------------------------------------------------------------
  */

  const clearAuthStorage = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    localStorage.removeItem("member");
    localStorage.removeItem("memberId");
  }, []);

  /*
  |--------------------------------------------------------------------------
  | SET AUTH SESSION
  |--------------------------------------------------------------------------
  |
  | Used after:
  |
  | - Login
  | - Registration
  | - Token refresh
  |
  */

  const setAuthSession = useCallback(
    ({
      accessToken,
      refreshToken,
      user: loggedInUser,
      member: loggedInMember,
      memberId,
    } = {}) => {
      console.log(
        "SETTING AUTH SESSION..."
      );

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
          JSON.stringify(loggedInUser)
        );

        setUser(loggedInUser);
      }

      /*
      |--------------------------------------------------------------------------
      | MEMBER
      |--------------------------------------------------------------------------
      */

      if (loggedInMember) {
        localStorage.setItem(
          "member",
          JSON.stringify(loggedInMember)
        );

        setMember(loggedInMember);
      }

      /*
      |--------------------------------------------------------------------------
      | MEMBER ID
      |--------------------------------------------------------------------------
      */

      const resolvedMemberId =
        memberId ||
        loggedInMember?._id ||
        loggedInMember?.id ||
        null;

      if (resolvedMemberId) {
        localStorage.setItem(
          "memberId",
          resolvedMemberId
        );
      }

      setError(null);

      console.log(
        "AUTH SESSION READY."
      );

      return {
        user: loggedInUser || null,
        member: loggedInMember || null,
        memberId: resolvedMemberId,
        accessToken:
          accessToken ||
          localStorage.getItem(
            "accessToken"
          ),
      };
    },
    []
  );

  /*
  |--------------------------------------------------------------------------
  | SET MEMBER SESSION
  |--------------------------------------------------------------------------
  |
  | Useful if membership selection updates
  | the member object after payment.
  |
  */

  const setMemberSession = useCallback(
    (memberData) => {
      if (!memberData) {
        return;
      }

      setMember(memberData);

      localStorage.setItem(
        "member",
        JSON.stringify(memberData)
      );

      const memberId =
        memberData?._id ||
        memberData?.id ||
        null;

      if (memberId) {
        localStorage.setItem(
          "memberId",
          memberId
        );
      }
    },
    []
  );

  /*
  |--------------------------------------------------------------------------
  | LOGOUT
  |--------------------------------------------------------------------------
  */

  const logout = useCallback(() => {
    console.log("LOGGING OUT...");

    clearAuthStorage();

    setUser(null);
    setMember(null);
    setError(null);
  }, [clearAuthStorage]);

  /*
  |--------------------------------------------------------------------------
  | AUTH STATE
  |--------------------------------------------------------------------------
  */

  const isAuthenticated = Boolean(user);

  const role = user?.role || null;

  const memberId =
    member?._id ||
    member?.id ||
    localStorage.getItem("memberId") ||
    null;

  /*
  |--------------------------------------------------------------------------
  | PROVIDER
  |--------------------------------------------------------------------------
  */

  return (
    <AuthContext.Provider
      value={{
        /*
        |--------------------------------------------------------------------------
        | USER
        |--------------------------------------------------------------------------
        */

        user,
        setUser,

        /*
        |--------------------------------------------------------------------------
        | MEMBER
        |--------------------------------------------------------------------------
        */

        member,
        setMember,

        memberId,

        /*
        |--------------------------------------------------------------------------
        | AUTH
        |--------------------------------------------------------------------------
        */

        isAuthenticated,

        role,

        loading,

        error,

        /*
        |--------------------------------------------------------------------------
        | SESSION
        |--------------------------------------------------------------------------
        */

        setAuthSession,

        setMemberSession,

        /*
        |--------------------------------------------------------------------------
        | ACTIONS
        |--------------------------------------------------------------------------
        */

        logout,

        loadUser,

        refreshUser: loadUser,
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

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};
