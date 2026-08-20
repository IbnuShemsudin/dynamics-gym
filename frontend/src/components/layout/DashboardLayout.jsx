import { useState } from "react";

import {
  Menu,
  Search,
  Bell,
  ChevronDown,
} from "lucide-react";

import {
  Outlet,
  useLocation,
} from "react-router-dom";

import Sidebar from "./Sidebar";
import { useAuth } from "../../context/AuthContext";

const pageTitles = {
  "/admin/dashboard": {
    title: "Dashboard",
    subtitle: "Overview of your gym",
  },

  "/admin/members": {
    title: "Members",
    subtitle: "Manage your gym members",
  },

  "/admin/subscriptions": {
    title: "Subscriptions",
    subtitle: "Manage membership plans and subscriptions",
  },

  "/admin/payments": {
    title: "Payments",
    subtitle: "Track gym payments and transactions",
  },

  "/admin/attendance": {
    title: "Attendance",
    subtitle: "Monitor member attendance",
  },

  "/admin/trainers": {
    title: "Trainers",
    subtitle: "Manage your gym trainers",
  },

  "/admin/training-sessions": {
    title: "Training Sessions",
    subtitle: "Manage personal training sessions",
  },

  "/admin/reports": {
    title: "Reports",
    subtitle: "Gym performance and analytics",
  },

  "/admin/settings": {
    title: "Settings",
    subtitle: "Manage your gym settings",
  },
};

const DashboardLayout = () => {
  const [mobileOpen, setMobileOpen] =
    useState(false);

  const { user } = useAuth();

  const location = useLocation();

  const currentPage =
    pageTitles[location.pathname] || {
      title: "Dashboard",
      subtitle: "Overview of your gym",
    };

  const initials = `${user?.firstName?.[0] || ""}${
    user?.lastName?.[0] || ""
  }`;

  return (
    <div className="min-h-screen bg-[#111318] text-white">

      {/* ======================================================
          SIDEBAR
      ====================================================== */}

      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* ======================================================
          MAIN
      ====================================================== */}

      <div className="lg:pl-[260px]">

        {/* ====================================================
            TOPBAR
        ==================================================== */}

        <header className="sticky top-0 z-30 h-[76px] border-b border-white/[0.06] bg-[#111318]/95 backdrop-blur-xl">

          <div className="flex h-full items-center justify-between px-4 sm:px-6 lg:px-8">

            {/* LEFT */}

            <div className="flex items-center gap-4">

              <button
                type="button"
                onClick={() =>
                  setMobileOpen(true)
                }
                className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white lg:hidden"
              >
                <Menu size={22} />
              </button>

              <div>

                <h1 className="text-lg font-bold">
                  {currentPage.title}
                </h1>

                <p className="hidden text-xs text-zinc-500 sm:block">
                  {currentPage.subtitle}
                </p>

              </div>

            </div>

            {/* RIGHT */}

            <div className="flex items-center gap-2 sm:gap-4">

              {/* SEARCH */}

              <button
                type="button"
                className="
                  hidden
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-white/[0.06]
                  bg-[#1d2027]
                  text-zinc-400
                  transition
                  hover:border-white/10
                  hover:text-white
                  sm:flex
                "
              >
                <Search size={18} />
              </button>

              {/* NOTIFICATIONS */}

              <button
                type="button"
                className="
                  relative
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-white/[0.06]
                  bg-[#1d2027]
                  text-zinc-400
                  transition
                  hover:border-white/10
                  hover:text-white
                "
              >
                <Bell size={18} />

                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#ff6500]" />
              </button>

              {/* DIVIDER */}

              <div className="hidden h-8 w-px bg-white/[0.06] sm:block" />

              {/* USER */}

              <button
                type="button"
                className="
                  flex
                  items-center
                  gap-3
                  rounded-xl
                  px-1
                  py-1
                  transition
                  hover:bg-white/[0.04]
                "
              >

                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff6500] text-xs font-bold shadow-lg shadow-orange-500/10">
                  {initials}
                </div>

                <div className="hidden text-left sm:block">

                  <p className="max-w-[130px] truncate text-xs font-semibold">
                    {user?.firstName}{" "}
                    {user?.lastName}
                  </p>

                  <p className="text-[10px] capitalize text-zinc-500">
                    {user?.role}
                  </p>

                </div>

                <ChevronDown
                  size={15}
                  className="hidden text-zinc-500 sm:block"
                />

              </button>

            </div>

          </div>

        </header>

        {/* ====================================================
            PAGE CONTENT
        ==================================================== */}

        <main className="min-h-[calc(100vh-76px)]">
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default DashboardLayout;
