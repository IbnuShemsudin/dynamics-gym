import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const PAGE_META = [
  { prefix: "/dashboard/subscriptions/new", title: "New Subscription", section: "Operations" },
  { prefix: "/dashboard/subscriptions/", title: "Subscription Details", section: "Operations" },
  { prefix: "/dashboard/subscriptions", title: "Subscriptions", section: "Operations" },
  { prefix: "/dashboard/payments/", title: "Payment Details", section: "Operations" },
  { prefix: "/dashboard/payments", title: "Payments", section: "Operations" },
  { prefix: "/dashboard/members/", title: "Member Profile", section: "Operations" },
  { prefix: "/dashboard/members", title: "Members", section: "Operations" },
  { prefix: "/dashboard/attendance", title: "Attendance", section: "Operations" },
  { prefix: "/dashboard/trainers", title: "Trainers", section: "Coaching" },
  { prefix: "/dashboard/training-sessions", title: "Training Sessions", section: "Coaching" },
  { prefix: "/dashboard/reports", title: "Reports", section: "System" },
  { prefix: "/dashboard/settings", title: "Settings", section: "System" },
  { prefix: "/dashboard", title: "Dashboard", section: "Overview" },
];

const QUICK_JUMP_ITEMS = [
  { label: "Dashboard", group: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "Members", group: "Operations", to: "/dashboard/members", icon: Users },
  { label: "Subscriptions", group: "Operations", to: "/dashboard/subscriptions", icon: CreditCard },
  { label: "New Subscription", group: "Action", to: "/dashboard/subscriptions/new", icon: Plus },
  { label: "Payments", group: "Operations", to: "/dashboard/payments", icon: Wallet },
  { label: "Attendance", group: "Operations", to: "/dashboard/attendance", icon: ClipboardCheck },
  { label: "Trainers", group: "Coaching", to: "/dashboard/trainers", icon: Dumbbell },
  { label: "Training Sessions", group: "Coaching", to: "/dashboard/training-sessions", icon: CalendarDays },
  { label: "Reports", group: "System", to: "/dashboard/reports", icon: BarChart3 },
  { label: "Settings", group: "System", to: "/dashboard/settings", icon: Settings },
];

const DEFAULT_NOTIFICATIONS = [
  {
    id: 1,
    title: "Membership expiring",
    message: "A member subscription will expire soon.",
    time: "10 min ago",
    unread: true,
  },
  {
    id: 2,
    title: "Payment received",
    message: "A membership payment was successfully recorded.",
    time: "1 hour ago",
    unread: true,
  },
  {
    id: 3,
    title: "Training session",
    message: "You have an upcoming training session.",
    time: "2 hours ago",
    unread: false,
  },
];

const readNotifications = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem("dynamics_dashboard_notifications") || "[]"
    );
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    // ignore invalid storage state
  }
  return DEFAULT_NOTIFICATIONS;
};

const Topbar = ({ setMobileOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("dynamics_appearance") || "dark"
  );
  const [notifications, setNotifications] = useState(readNotifications);

  const pageMeta = useMemo(
    () =>
      PAGE_META.find((item) => location.pathname.startsWith(item.prefix)) || {
        title: "Dashboard",
        section: "Overview",
      },
    [location.pathname]
  );

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_JUMP_ITEMS;
    return QUICK_JUMP_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query]);

  // Global keyboard shortcut (Ctrl+K / Cmd+K) + outside click + Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileSearchOpen(false);
        setNotificationOpen(false);
        setUserMenuOpen(false);
      }
    };

    const handlePointerDown = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotificationOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  // Theme & notification sync listeners
  useEffect(() => {
    const handleThemeChange = (event) => {
      const selected =
        event?.detail?.preference || event?.detail?.theme || "dark";
      setTheme(selected);
    };

    const handleNotificationSync = () => {
      setNotifications(readNotifications());
    };

    window.addEventListener("dynamics-theme-change", handleThemeChange);
    window.addEventListener(
      "dynamics-notification-settings-change",
      handleNotificationSync
    );
    window.addEventListener("dynamics-admin-notification", handleNotificationSync);

    return () => {
      window.removeEventListener("dynamics-theme-change", handleThemeChange);
      window.removeEventListener(
        "dynamics-notification-settings-change",
        handleNotificationSync
      );
      window.removeEventListener(
        "dynamics-admin-notification",
        handleNotificationSync
      );
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("dynamics_appearance", nextTheme);

    const root = document.documentElement;
    root.dataset.theme = nextTheme;
    root.classList.toggle("dynamics-light", nextTheme === "light");
    root.style.colorScheme = nextTheme;

    window.dispatchEvent(
      new CustomEvent("dynamics-theme-change", {
        detail: { theme: nextTheme, preference: nextTheme },
      })
    );
  };

  const unreadCount = notifications.filter((item) => item.unread).length;

  const markAllRead = () => {
    setNotifications((previous) => {
      const updated = previous.map((item) => ({ ...item, unread: false }));
      localStorage.setItem(
        "dynamics_dashboard_notifications",
        JSON.stringify(updated)
      );
      return updated;
    });
  };

  const markNotificationRead = (id) => {
    setNotifications((previous) => {
      const updated = previous.map((item) =>
        item.id === id ? { ...item, unread: false } : item
      );
      localStorage.setItem(
        "dynamics_dashboard_notifications",
        JSON.stringify(updated)
      );
      return updated;
    });
  };

  const handleNavigateQuick = (to) => {
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setQuery("");
    navigate(to);
  };

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await logout();
    navigate("/login", { replace: true });
  };

  const fullName =
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Staff";

  const initials =
    `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() ||
    "D";

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#111318]/92 backdrop-blur-xl">
      <div className="flex h-[64px] items-center justify-between gap-3 px-3.5 sm:px-6 lg:h-[76px] lg:px-8">
      {/* LEFT: Mobile Toggle + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#1d2027] text-zinc-300 transition hover:border-white/[0.12] hover:text-white lg:hidden"
        >
          <Menu size={19} />
        </button>

        <div className="min-w-0">
          <p className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500 sm:block">
            {pageMeta.section}
          </p>
          <p className="truncate text-sm font-semibold text-white">
            {pageMeta.title}
          </p>
        </div>
      </div>

      {/* CENTER / RIGHT */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mobile Quick-Jump Toggle */}
        <button
          type="button"
          onClick={() => {
            setMobileSearchOpen((prev) => !prev);
            setNotificationOpen(false);
            setUserMenuOpen(false);
          }}
          aria-label="Search pages"
          className={`flex h-10 w-10 items-center justify-center rounded-xl border transition md:hidden ${
            mobileSearchOpen
              ? "border-[#ff6500]/40 bg-[#ff6500]/10 text-[#ff8133]"
              : "border-white/[0.07] bg-[#1a1d25] text-zinc-400 hover:text-white"
          }`}
        >
          {mobileSearchOpen ? <X size={17} /> : <Search size={17} />}
        </button>

        {/* Desktop Quick Jump Search */}
        <div ref={searchRef} className="relative hidden md:block">
          <div className="flex h-10 w-[260px] items-center gap-2.5 rounded-xl border border-white/[0.07] bg-[#1a1d25] px-3.5 transition focus-within:border-[#ff6500]/45 focus-within:ring-2 focus-within:ring-[#ff6500]/10 lg:w-[300px]">
            <Search size={15} className="shrink-0 text-zinc-500" />
            <input
              ref={searchInputRef}
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchResults.length > 0) {
                  handleNavigateQuick(searchResults[0].to);
                }
              }}
              placeholder="Jump to page..."
              className="w-full bg-transparent text-xs text-white outline-none placeholder:text-zinc-500"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-zinc-500 transition hover:text-white"
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            ) : (
              <kbd className="hidden shrink-0 rounded-md border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 lg:inline-block">
                ⌘K
              </kbd>
            )}
          </div>

          {searchOpen && (
            <div className="absolute right-0 top-12 z-50 w-full min-w-[280px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1d2027] p-2 shadow-2xl shadow-black/50">
              <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Quick Navigation
              </p>
              {searchResults.length === 0 ? (
                <p className="px-3 py-5 text-center text-xs text-zinc-500">
                  No pages match &ldquo;{query}&rdquo;
                </p>
              ) : (
                <div className="max-h-[290px] space-y-0.5 overflow-y-auto">
                  {searchResults.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.to}
                        type="button"
                        onClick={() => handleNavigateQuick(item.to)}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs text-zinc-300 transition hover:bg-white/[0.05] hover:text-white"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon size={15} className="text-[#ff6500]" />
                          {item.label}
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          {item.group}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          aria-label="Toggle appearance"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-[#1a1d25] text-zinc-400 transition hover:border-white/[0.14] hover:text-white"
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationOpen((prev) => !prev);
              setUserMenuOpen(false);
            }}
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-[#1a1d25] text-zinc-400 transition hover:border-white/[0.14] hover:text-white"
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff6500] px-1 text-[9px] font-bold text-white ring-2 ring-[#111318]">
                {unreadCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <div className="fixed inset-x-3 top-[72px] z-50 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1d2027] shadow-2xl shadow-black/50 sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-[350px]">
              <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3.5">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Notifications
                  </h3>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    {unreadCount} unread
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-[11px] font-medium text-[#ff6500] transition hover:text-[#ff8133]"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-[340px] overflow-y-auto divide-y divide-white/[0.04]">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell size={26} className="mx-auto text-zinc-600" />
                    <p className="mt-2.5 text-xs text-zinc-400">
                      No notifications
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() => markNotificationRead(notification.id)}
                      className={`flex w-full gap-3 px-4 py-3.5 text-left transition hover:bg-white/[0.04] ${
                        notification.unread ? "bg-[#ff6500]/[0.05]" : ""
                      }`}
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff6500]/10 text-[#ff6500]">
                        <Bell size={14} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-white">
                            {notification.title}
                          </p>
                          {notification.unread && (
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff6500]" />
                          )}
                        </div>
                        <p className="mt-1 text-[11px] leading-4 text-zinc-400">
                          {notification.message}
                        </p>
                        <p className="mt-1 text-[10px] text-zinc-600">
                          {notification.time}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className="border-t border-white/[0.06] p-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setNotificationOpen(false);
                    navigate("/dashboard/settings");
                  }}
                  className="w-full rounded-xl py-2 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
                >
                  Notification settings
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="hidden h-7 w-px bg-white/[0.08] sm:block" />

        {/* User Menu */}
        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen((prev) => !prev);
              setNotificationOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-xl border border-transparent p-1 pr-2 transition hover:border-white/[0.08] hover:bg-[#1a1d25]"
          >
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={fullName}
                className="h-8 w-8 rounded-full object-cover ring-2 ring-[#ff6500]/30"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#ff7b24] to-[#c94700] text-[11px] font-bold text-white">
                {initials}
              </div>
            )}

            <div className="hidden text-left sm:block">
              <p className="max-w-[130px] truncate text-xs font-semibold text-white">
                {fullName}
              </p>
              <p className="text-[10px] capitalize text-zinc-500">
                {user?.role}
              </p>
            </div>

            <ChevronDown
              size={14}
              className={`hidden text-zinc-500 transition sm:block ${
                userMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {userMenuOpen && (
            <div className="fixed right-3 top-[72px] z-50 w-[230px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1d2027] p-2 shadow-2xl shadow-black/50 sm:absolute sm:right-0 sm:top-12">
              <div className="border-b border-white/[0.06] px-3 py-2.5">
                <p className="truncate text-xs font-semibold text-white">
                  {fullName}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                  {user?.email}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate("/dashboard/settings");
                }}
                className="mt-1.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/[0.05] hover:text-white"
              >
                <User size={15} className="text-zinc-500" />
                Profile
              </button>

              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate("/dashboard/settings");
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/[0.05] hover:text-white"
              >
                <Settings size={15} className="text-zinc-500" />
                Settings
              </button>

              <div className="my-1.5 border-t border-white/[0.06]" />

              <button
                type="button"
                onClick={handleLogout}
                disabled={false}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-400 transition hover:bg-rose-500/10"
              >
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Mobile Quick-Jump Panel */}
      {mobileSearchOpen && (
        <div className="border-t border-white/[0.06] bg-[#161920] p-3 md:hidden">
          <div className="flex h-10 items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#1a1d25] px-3.5 focus-within:border-[#ff6500]/50">
            <Search size={15} className="shrink-0 text-zinc-500" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchResults.length > 0) {
                  handleNavigateQuick(searchResults[0].to);
                }
              }}
              placeholder="Jump to page..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-zinc-500"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="mt-2 grid max-h-[240px] grid-cols-2 gap-1.5 overflow-y-auto">
            {searchResults.length === 0 ? (
              <p className="col-span-2 py-4 text-center text-xs text-zinc-500">
                No pages match &ldquo;{query}&rdquo;
              </p>
            ) : (
              searchResults.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => handleNavigateQuick(item.to)}
                    className="flex items-center gap-2 rounded-xl border border-white/[0.05] bg-[#1d2027] px-3 py-2.5 text-left text-xs font-medium text-zinc-200 active:bg-white/[0.06]"
                  >
                    <Icon size={14} className="shrink-0 text-[#ff6500]" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Topbar;
