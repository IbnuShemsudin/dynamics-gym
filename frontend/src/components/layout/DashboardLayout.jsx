import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import MobileBottomNav from "./MobileBottomNav";

const DashboardLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("dynamics_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });

  const handleToggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("dynamics_sidebar_collapsed", String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#111318] text-white">
      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      <div
        className={`transition-all duration-300 ease-out ${
          sidebarCollapsed ? "lg:pl-[78px]" : "lg:pl-[260px]"
        }`}
      >
        <Topbar setMobileOpen={setMobileOpen} />

        <main className="min-h-[calc(100vh-64px)] pb-[calc(76px+env(safe-area-inset-bottom,0px))] lg:min-h-[calc(100vh-76px)] lg:pb-0">
          <Outlet />
        </main>
      </div>

      <MobileBottomNav onOpenMenu={() => setMobileOpen(true)} />
    </div>
  );
};

export default DashboardLayout;
