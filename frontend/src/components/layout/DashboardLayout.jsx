import { useState } from "react";

import {
  Outlet,
  useLocation,
} from "react-router-dom";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const pageTitles = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Overview of your gym",
  },

  "/dashboard/members": {
    title: "Members",
    subtitle: "Manage your gym members",
  },

  "/dashboard/subscriptions": {
    title: "Subscriptions",
    subtitle:
      "Manage membership plans and subscriptions",
  },

  "/dashboard/payments": {
    title: "Payments",
    subtitle:
      "Track gym payments and transactions",
  },

  "/dashboard/attendance": {
    title: "Attendance",
    subtitle:
      "Monitor member attendance",
  },

  "/dashboard/trainers": {
    title: "Trainers",
    subtitle:
      "Manage your gym trainers",
  },

  "/dashboard/training-sessions": {
    title: "Training Sessions",
    subtitle:
      "Manage personal training sessions",
  },

  "/dashboard/reports": {
    title: "Reports",
    subtitle:
      "Gym performance and analytics",
  },

  "/dashboard/settings": {
    title: "Settings",
    subtitle:
      "Manage your gym settings",
  },
};

const DashboardLayout = () => {
  const [
    mobileOpen,
    setMobileOpen,
  ] = useState(false);

  const location =
    useLocation();

  const currentPage =
    pageTitles[
      location.pathname
    ] || {
      title: "Dashboard",
      subtitle:
        "Overview of your gym",
    };

  return (
    <div className="min-h-screen bg-[#111318] text-white">

      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={
          setMobileOpen
        }
      />

      <div className="lg:pl-[260px]">

        <Topbar
          setMobileOpen={
            setMobileOpen
          }
        />

        <main className="min-h-[calc(100vh-76px)]">

          <Outlet />

        </main>

      </div>

    </div>
  );
};

export default DashboardLayout;