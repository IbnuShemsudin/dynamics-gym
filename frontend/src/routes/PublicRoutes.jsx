import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import PublicBottomNav from "../components/public/PublicBottomNav";

const HIDE_BOTTOM_NAV_PATHS = [
  "/login",
  "/register",
  "/checkout",
  "/payment",
];

const PublicRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="public-theme flex min-h-screen items-center justify-center bg-[#111318]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#ff6500]" />
          <p className="mt-4 text-sm text-white/40">Loading Dynamics...</p>
        </div>
      </div>
    );
  }

  const authOnlyRoutes = ["/login", "/register"];
  const isAuthOnlyRoute = authOnlyRoutes.includes(location.pathname);

  if (user && isAuthOnlyRoute) {
    const role = user?.role?.toLowerCase();

    if (["admin", "manager", "receptionist"].includes(role)) {
      return <Navigate to="/dashboard" replace />;
    }

    if (role === "member" || role === "trainer") {
      return <Navigate to="/" replace />;
    }
  }

  const showBottomNav = !HIDE_BOTTOM_NAV_PATHS.some((path) =>
    location.pathname.startsWith(path)
  );

  return (
    <div
      className={`public-theme ${
        showBottomNav
          ? "pb-[calc(64px+env(safe-area-inset-bottom,0px))] lg:pb-0"
          : ""
      }`}
    >
      <Outlet />
      {showBottomNav && <PublicBottomNav />}
    </div>
  );
};

export default PublicRoute;
