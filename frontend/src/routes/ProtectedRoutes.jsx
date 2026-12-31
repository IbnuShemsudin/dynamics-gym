import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ allowedRoles = [] }) => {
  const {
    user,
    loading,
    isAuthenticated,
  } = useAuth();

  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#E7AE4F]" />
          <p className="mt-4 text-sm text-white/40">
            Checking authentication...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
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

  if (allowedRoles.length > 0) {
    const userRole = user?.role?.toLowerCase();
    const normalizedAllowed = allowedRoles.map((role) =>
      role.toLowerCase()
    );

    if (!normalizedAllowed.includes(userRole)) {
      const isStaff = [
        "admin",
        "manager",
        "receptionist",
      ].includes(userRole);

      return (
        <Navigate
          to={isStaff ? "/dashboard" : "/"}
          replace
        />
      );
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
