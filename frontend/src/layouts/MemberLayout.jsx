import {
  Link,
  NavLink,
  Outlet,
} from "react-router-dom";

import {
  LayoutDashboard,
  CreditCard,
  CalendarCheck,
  User,
  Settings,
  LogOut,
  Dumbbell,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const MemberLayout = () => {
  const {
    user,
    logout,
  } = useAuth();

  const navigation = [
    {
      name: "Dashboard",
      path: "/member/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Membership",
      path: "/member/membership",
      icon: Dumbbell,
    },
    {
      name: "Payments",
      path: "/member/payments",
      icon: CreditCard,
    },
    {
      name: "Attendance",
      path: "/member/attendance",
      icon: CalendarCheck,
    },
    {
      name: "Profile",
      path: "/member/profile",
      icon: User,
    },
    {
      name: "Settings",
      path: "/member/settings",
      icon: Settings,
    },
  ];

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="hidden w-64 shrink-0 border-r border-white/[0.07] bg-[#0d0d0d] lg:block">

          {/* LOGO */}
          <div className="flex h-20 items-center border-b border-white/[0.07] px-6">

            <Link
              to="/member/dashboard"
              className="flex items-center gap-3"
            >
              <Dumbbell
                size={25}
                className="text-[#E7AE4F]"
              />

              <div>
                <div className="font-serif text-lg tracking-wide">
                  DYNAMICS
                </div>

                <div className="text-[8px] tracking-[0.3em] text-[#E7AE4F]">
                  FITNESS CLUB
                </div>
              </div>
            </Link>

          </div>

          {/* NAVIGATION */}
          <nav className="p-4">

            <p className="mb-3 px-3 text-[9px] uppercase tracking-[0.25em] text-white/25">
              Member Portal
            </p>

            <div className="space-y-1">

              {navigation.map(
                ({
                  name,
                  path,
                  icon: Icon,
                }) => (
                  <NavLink
                    key={path}
                    to={path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                        isActive
                          ? "bg-[#E7AE4F]/10 text-[#E7AE4F]"
                          : "text-white/45 hover:bg-white/[0.04] hover:text-white"
                      }`
                    }
                  >
                    <Icon size={17} />

                    {name}
                  </NavLink>
                )
              )}

            </div>

          </nav>

          {/* LOGOUT */}
          <div className="absolute bottom-0 w-64 border-t border-white/[0.07] p-4">

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/40 transition hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut size={17} />

              Sign out
            </button>

          </div>

        </aside>

        {/* MAIN */}
        <main className="min-w-0 flex-1">

          {/* HEADER */}
          <header className="flex h-20 items-center justify-between border-b border-white/[0.07] bg-[#0d0d0d] px-6">

            <div>
              <p className="text-xs text-white/30">
                Welcome back
              </p>

              <h1 className="text-sm font-semibold">
                {user?.firstName}{" "}
                {user?.lastName}
              </h1>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E7AE4F]/10 text-sm font-semibold text-[#E7AE4F]">
              {user?.firstName
                ?.charAt(0)
                ?.toUpperCase()}
            </div>

          </header>

          {/* PAGE */}
          <div className="p-6 lg:p-8">
            <Outlet />
          </div>

        </main>

      </div>
    </div>
  );
};

export default MemberLayout;
