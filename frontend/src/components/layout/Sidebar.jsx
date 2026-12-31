import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  Dumbbell,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Settings,
  Users,
  Wallet,
  X,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, end: true },
    ],
  },
  {
    label: "Operations",
    items: [
      { name: "Members", path: "/dashboard/members", icon: Users },
      { name: "Subscriptions", path: "/dashboard/subscriptions", icon: CreditCard },
      { name: "Payments", path: "/dashboard/payments", icon: Wallet },
      { name: "Attendance", path: "/dashboard/attendance", icon: ClipboardCheck },
    ],
  },
  {
    label: "Coaching",
    items: [
      { name: "Trainers", path: "/dashboard/trainers", icon: Dumbbell },
      {
        name: "Training Sessions",
        path: "/dashboard/training-sessions",
        icon: CalendarDays,
      },
    ],
  },
  {
    label: "System",
    items: [
      { name: "Reports", path: "/dashboard/reports", icon: BarChart3 },
      { name: "Settings", path: "/dashboard/settings", icon: Settings },
    ],
  },
];

const ROLE_STYLES = {
  admin: "border-[#ff6500]/25 bg-[#ff6500]/10 text-[#ff8133]",
  manager: "border-violet-500/25 bg-violet-500/10 text-violet-300",
  receptionist: "border-blue-500/25 bg-blue-500/10 text-blue-300",
};

const Sidebar = ({
  mobileOpen,
  setMobileOpen,
  collapsed = false,
  onToggleCollapse,
}) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [mobileOpen, setMobileOpen]);

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const fullName =
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Staff Member";

  const initials =
    `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() ||
    "D";

  const roleKey = String(user?.role || "staff").toLowerCase();
  const roleBadge =
    ROLE_STYLES[roleKey] ||
    "border-white/[0.1] bg-white/[0.05] text-zinc-300";

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Rail */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/[0.06] bg-[#161920] text-white transition-all duration-300 ease-out lg:translate-x-0 ${
          collapsed ? "lg:w-[78px]" : "lg:w-[260px]"
        } w-[264px] ${mobileOpen ? "translate-x-0 shadow-2xl shadow-black/60" : "-translate-x-full"}`}
      >
        {/* Subtle top ambient brand glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top_left,rgba(255,101,0,0.12),transparent_70%)]" />

        {/* Desktop Collapse Toggle */}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="absolute -right-3 top-[62px] z-20 hidden h-6 w-6 items-center justify-center rounded-full border border-white/[0.12] bg-[#1d2027] text-zinc-400 shadow-lg transition hover:border-[#ff6500]/50 hover:text-white lg:flex"
          >
            {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
          </button>
        )}

        {/* Brand Header */}
        <div
          className={`relative flex h-[76px] shrink-0 items-center border-b border-white/[0.06] ${
            collapsed ? "justify-between px-5 lg:justify-center lg:px-0" : "justify-between px-5"
          }`}
        >
          <Link
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="group flex items-center gap-3 overflow-hidden"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff7b24] to-[#d94d00] text-white shadow-lg shadow-orange-500/20 ring-1 ring-white/15 transition group-hover:scale-[1.03]">
              <Dumbbell size={20} strokeWidth={2.4} />
            </div>

            <div className={`min-w-0 leading-none ${collapsed ? "lg:hidden" : ""}`}>
              <p className="text-[17px] font-black tracking-tight text-white">
                DYNAMICS
              </p>
              <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.26em] text-zinc-500">
                Gym Console
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="relative flex-1 overflow-y-auto overflow-x-hidden px-3 py-5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.08)_transparent]">
          <div className="space-y-6">
            {NAV_GROUPS.map((group, groupIndex) => (
              <div key={group.label}>
                {collapsed ? (
                  groupIndex > 0 && (
                    <div className="mx-3 mb-3 hidden h-px bg-white/[0.06] lg:block" />
                  )
                ) : null}

                <p
                  className={`mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500 ${
                    collapsed ? "lg:hidden" : ""
                  }`}
                >
                  {group.label}
                </p>

                <nav className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end={Boolean(item.end)}
                        title={collapsed ? item.name : undefined}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `group relative flex h-10 items-center rounded-xl text-[13px] font-medium transition-all duration-150 ${
                            collapsed
                              ? "gap-3 px-3 lg:justify-center lg:gap-0 lg:px-0"
                              : "gap-3 px-3"
                          } ${
                            isActive
                              ? "border border-[#ff6500]/20 bg-[#ff6500]/[0.12] text-white shadow-sm"
                              : "border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {/* Active left accent pill */}
                            {isActive && (
                              <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#ff6500] shadow-[0_0_10px_rgba(255,101,0,0.6)]" />
                            )}

                            <Icon
                              size={17}
                              strokeWidth={isActive ? 2.2 : 1.9}
                              className={`shrink-0 transition-colors ${
                                isActive
                                  ? "text-[#ff7a22]"
                                  : "text-zinc-500 group-hover:text-zinc-200"
                              }`}
                            />

                            <span
                              className={`flex-1 truncate ${
                                collapsed ? "lg:hidden" : ""
                              }`}
                            >
                              {item.name}
                            </span>

                            {isActive && !collapsed && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[#ff6500]" />
                            )}
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>
        </div>

        {/* Public Website Quick Link */}
        <div className="shrink-0 px-3 pb-3">
          <Link
            to="/"
            title={collapsed ? "Public website" : undefined}
            className={`group flex h-9 items-center rounded-xl border border-white/[0.06] bg-white/[0.02] text-xs font-medium text-zinc-400 transition hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-white ${
              collapsed ? "justify-between px-3 lg:justify-center lg:px-0" : "justify-between px-3"
            }`}
          >
            <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>
              Public Website
            </span>
            <ExternalLink
              size={14}
              className="shrink-0 text-zinc-500 transition group-hover:text-[#ff7a22]"
            />
          </Link>
        </div>

        {/* User Profile Footer */}
        <div className="shrink-0 border-t border-white/[0.06] bg-[#13161c]/80 p-3">
          <div
            className={`flex items-center rounded-xl border border-white/[0.06] bg-[#1a1d25] p-2.5 ${
              collapsed ? "gap-3 lg:flex-col lg:gap-2.5 lg:p-2" : "gap-3"
            }`}
          >
            <Link
              to="/dashboard/settings"
              onClick={() => setMobileOpen(false)}
              title="Account settings"
              className="relative shrink-0"
            >
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={fullName}
                  className="h-9 w-9 rounded-full object-cover ring-2 ring-[#ff6500]/30"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#ff7b24] to-[#c94700] text-xs font-bold text-white ring-2 ring-white/10">
                  {initials}
                </div>
              )}
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#1a1d25] bg-emerald-400" />
            </Link>

            <div className={`min-w-0 flex-1 ${collapsed ? "lg:hidden" : ""}`}>
              <p className="truncate text-xs font-semibold text-white">
                {fullName}
              </p>
              <span
                className={`mt-1 inline-flex rounded-full border px-2 py-px text-[9px] font-semibold uppercase tracking-wider ${roleBadge}`}
              >
                {roleKey}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              title="Sign out"
              aria-label="Sign out"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50"
            >
              {signingOut ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <LogOut size={15} />
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
