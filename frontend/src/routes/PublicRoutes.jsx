import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const PublicRoute = () => {
  const {
    user,
    loading,
  } = useAuth();

  const location =
    useLocation();

  /*
  |--------------------------------------------------------------------------
  | WAIT FOR AUTH CHECK
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <div className="public-theme flex min-h-screen items-center justify-center bg-[#080808]">

        <div className="text-center">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#E7AE4F]" />

          <p className="mt-4 text-sm text-white/40">
            Loading Dynamics...
          </p>

        </div>

      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ONLY LOGIN AND REGISTER ARE AUTH-ONLY
  |--------------------------------------------------------------------------
  */

  const authOnlyRoutes = [
    "/login",
    "/register",
  ];

  const isAuthOnlyRoute =
    authOnlyRoutes.includes(
      location.pathname
    );

  /*
  |--------------------------------------------------------------------------
  | LOGGED-IN USER VISITS LOGIN / REGISTER
  |--------------------------------------------------------------------------
  */

  if (
    user &&
    isAuthOnlyRoute
  ) {
    const role =
      user?.role?.toLowerCase();

    /*
    |--------------------------------------------------------------------------
    | ADMIN / STAFF
    |--------------------------------------------------------------------------
    */

    if (
      role === "admin" ||
      role === "manager" ||
      role === "receptionist"
    ) {
      return (
        <Navigate
          to="/dashboard"
          replace
        />
      );
    }

    /*
    |--------------------------------------------------------------------------
    | MEMBER
    |--------------------------------------------------------------------------
    */

    if (role === "member") {
      return (
        <Navigate
          to="/"
          replace
        />
      );
    }

    /*
    |--------------------------------------------------------------------------
    | TRAINER
    |--------------------------------------------------------------------------
    */

    if (role === "trainer") {
      return (
        <Navigate
          to="/"
          replace
        />
      );
    }
  }

  /*
  |--------------------------------------------------------------------------
  | PUBLIC PAGE
  |--------------------------------------------------------------------------
  |
  | IMPORTANT:
  |
  | Logged-in members are still allowed
  | to visit the public website.
  |
  |--------------------------------------------------------------------------
  */

  return (
    <div className="public-theme">
      <Outlet />
    </div>
  );
};

export default PublicRoute;