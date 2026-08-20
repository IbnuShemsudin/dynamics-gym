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
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">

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
  | ONLY AUTH PAGES ARE RESTRICTED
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
  | LOGGED-IN USER VISITS LOGIN/REGISTER
  |--------------------------------------------------------------------------
  */

  if (
    user &&
    isAuthOnlyRoute
  ) {
    return (
      <Navigate
        to="/redirect"
        replace
      />
    );
  }

  /*
  |--------------------------------------------------------------------------
  | PUBLIC PAGE
  |--------------------------------------------------------------------------
  */

  return <Outlet />;
};

export default PublicRoute;
