import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const ProtectedRoute = () => {
  const {
    loading,
    isAuthenticated,
  } = useAuth();

  const location = useLocation();

  // ============================================================
  // AUTH CHECK IN PROGRESS
  // ============================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="text-center">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#E7AE4F]" />

          <p className="mt-4 text-sm text-white/40">
            Checking authentication...
          </p>

        </div>
      </div>
    );
  }

  // ============================================================
  // NOT AUTHENTICATED
  // ============================================================

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
        }}
      />
    );
  }

  // ============================================================
  // AUTHENTICATED
  // ============================================================

  return <Outlet />;
};

export default ProtectedRoute;