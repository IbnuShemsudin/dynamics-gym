import {
  Navigate,
  Outlet,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const AdminRoute = () => {
  const {
    user,
    loading,
    isAuthenticated,
  } = useAuth();

  /*
  |--------------------------------------------------------------------------
  | AUTH CHECK
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808]">

        <div className="text-center">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#E7AE4F]" />

          <p className="mt-4 text-sm text-white/40">
            Checking permissions...
          </p>

        </div>

      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | NOT AUTHENTICATED
  |--------------------------------------------------------------------------
  */

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ROLE
  |--------------------------------------------------------------------------
  */

  const role =
    user?.role?.toLowerCase();

  const isStaff =
    role === "admin" ||
    role === "manager" ||
    role === "receptionist";

  /*
  |--------------------------------------------------------------------------
  | MEMBER / OTHER USER
  |--------------------------------------------------------------------------
  */

  if (!isStaff) {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ADMIN DASHBOARD
  |--------------------------------------------------------------------------
  */

  return <Outlet />;
};

export default AdminRoute;