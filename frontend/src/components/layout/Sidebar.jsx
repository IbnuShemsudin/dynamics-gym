import {
  LayoutDashboard,
  Users,
  CreditCard,
  Wallet,
  ClipboardCheck,
  Dumbbell,
  CalendarDays,
  BarChart3,
  Settings,
  LogOut,
  X,
  ChevronRight,
} from "lucide-react";

import {
  NavLink,
} from "react-router-dom";

import { motion } from "framer-motion";

import { useAuth } from "../../context/AuthContext";

const mainNavigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Members",
    path: "/dashboard/members",
    icon: Users,
  },
  {
    name: "Subscriptions",
    path: "/dashboard/subscriptions",
    icon: CreditCard,
  },
  {
    name: "Payments",
    path: "/dashboard/payments",
    icon: Wallet,
  },
  {
    name: "Attendance",
    path: "/dashboard/attendance",
    icon: ClipboardCheck,
  },
  {
    name: "Trainers",
    path: "/dashboard/trainers",
    icon: Dumbbell,
  },
  {
    name: "Training Sessions",
    path: "/dashboard/training-sessions",
    icon: CalendarDays,
  },
];

const Sidebar = ({
  mobileOpen,
  setMobileOpen,
}) => {
  const {
    user,
    logout,
  } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const initials =
    `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`
      .toUpperCase() || "U";

  return (
    <>
      {/* MOBILE OVERLAY */}

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() =>
            setMobileOpen(false)
          }
        />
      )}

      {/* SIDEBAR */}

      <motion.aside
        initial={{
          x: -280,
        }}
        animate={{
          x: 0,
        }}
        transition={{
          duration: 0.25,
        }}
        className={`
          fixed
          inset-y-0
          left-0
          z-50
          flex
          w-[260px]
          flex-col
          border-r
          border-white/[0.06]
          bg-[#1d2027]
          text-white
          transition-transform
          duration-300
          lg:translate-x-0

          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >

        {/* =====================================================
            LOGO
        ===================================================== */}

        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/[0.06] px-6">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff6500] shadow-lg shadow-orange-500/20">

              <Dumbbell
                size={21}
                strokeWidth={2.5}
              />

            </div>

            <div>

              <h1 className="text-[18px] font-black tracking-tight">
                DYNAMICS
              </h1>

              <p className="text-[9px] font-semibold tracking-[0.28em] text-zinc-500">
                GYM MANAGEMENT
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={() =>
              setMobileOpen(false)
            }
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X size={19} />
          </button>

        </div>

        {/* =====================================================
            NAVIGATION
        ===================================================== */}

        <div className="flex-1 overflow-y-auto px-4 py-6">

          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-600">
            Main Menu
          </p>

          <nav className="space-y-1">

            {mainNavigation.map(
              (item) => {
                const Icon =
                  item.icon;

                return (
                  <NavLink
                    key={
                      item.path
                    }
                    to={
                      item.path
                    }
                    end={
                      item.path ===
                      "/dashboard"
                    }
                    onClick={() =>
                      setMobileOpen(
                        false
                      )
                    }
                    className={({
                      isActive,
                    }) =>
                      `
                      group
                      flex
                      h-11
                      items-center
                      gap-3
                      rounded-lg
                      px-3
                      text-[13px]
                      font-medium
                      transition-all

                      ${
                        isActive
                          ? "bg-[#ff6500] text-white shadow-lg shadow-orange-500/10"
                          : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                      }
                      `
                    }
                  >

                    <Icon size={18} />

                    <span className="flex-1">
                      {item.name}
                    </span>

                    <ChevronRight
                      size={14}
                      className="opacity-0 transition group-hover:opacity-50"
                    />

                  </NavLink>
                );
              }
            )}

          </nav>

          {/* MANAGEMENT */}

          <p className="mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-600">
            Management
          </p>

          <nav className="space-y-1">

            <NavLink
              to="/dashboard/reports"
              onClick={() =>
                setMobileOpen(
                  false
                )
              }
              className={({
                isActive,
              }) =>
                `
                group
                flex
                h-11
                items-center
                gap-3
                rounded-lg
                px-3
                text-[13px]
                font-medium
                transition-all

                ${
                  isActive
                    ? "bg-[#ff6500] text-white shadow-lg shadow-orange-500/10"
                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                }
                `
              }
            >

              <BarChart3
                size={18}
              />

              <span className="flex-1">
                Reports
              </span>

              <ChevronRight
                size={14}
                className="opacity-0 transition group-hover:opacity-50"
              />

            </NavLink>

            <NavLink
              to="/dashboard/settings"
              onClick={() =>
                setMobileOpen(
                  false
                )
              }
              className={({
                isActive,
              }) =>
                `
                group
                flex
                h-11
                items-center
                gap-3
                rounded-lg
                px-3
                text-[13px]
                font-medium
                transition-all

                ${
                  isActive
                    ? "bg-[#ff6500] text-white shadow-lg shadow-orange-500/10"
                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                }
                `
              }
            >

              <Settings
                size={18}
              />

              <span className="flex-1">
                Settings
              </span>

              <ChevronRight
                size={14}
                className="opacity-0 transition group-hover:opacity-50"
              />

            </NavLink>

          </nav>

        </div>

        {/* =====================================================
            CURRENT PLAN
        ===================================================== */}

        <div className="shrink-0 px-4 pb-4">

          <div className="rounded-xl border border-white/[0.06] bg-[#242730] p-4">

            <div className="mb-2 flex items-center justify-between">

              <span className="text-xs text-zinc-400">
                Current Plan
              </span>

              <span className="rounded-md bg-[#ff6500] px-2 py-1 text-[9px] font-bold uppercase text-white">
                PRO
              </span>

            </div>

            <p className="text-sm font-semibold">
              Dynamics Premium
            </p>

            <p className="mt-1 text-[11px] text-zinc-500">
              Gym management system
            </p>

          </div>

        </div>

        {/* =====================================================
            USER
        ===================================================== */}

        <div className="shrink-0 border-t border-white/[0.06] p-4">

          <div className="mb-2 flex items-center gap-3">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ff6500] text-xs font-bold">
              {initials}
            </div>

            <div className="min-w-0 flex-1">

              <p className="truncate text-xs font-semibold">
                {user?.firstName}{" "}
                {user?.lastName}
              </p>

              <p className="truncate text-[10px] capitalize text-zinc-500">
                {user?.role}
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={
              handleLogout
            }
            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-xs text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
          >

            <LogOut size={16} />

            Sign out

          </button>

        </div>

      </motion.aside>
    </>
  );
};

export default Sidebar;