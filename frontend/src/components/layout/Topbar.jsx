import { useEffect, useState } from "react";
import {
  Bell,
  Menu,
  Search,
  ChevronDown,
  Moon,
  Sun,
  Settings,
  User,
  LogOut,
  Check,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Topbar = ({ setMobileOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notificationOpen, setNotificationOpen] =
    useState(false);

  const [userMenuOpen, setUserMenuOpen] =
    useState(false);

  const [theme, setTheme] = useState(
    localStorage.getItem(
      "dynamics_appearance"
    ) || "dark"
  );

  const [notifications, setNotifications] =
    useState(() => {
      try {
        const savedDashboard =
          JSON.parse(
            localStorage.getItem(
              "dynamics_dashboard_notifications"
            ) || "[]"
          );

        if (Array.isArray(savedDashboard) && savedDashboard.length) {
          return savedDashboard;
        }

        const savedSettings =
          JSON.parse(
            localStorage.getItem(
              "dynamics_notifications"
            ) || "null"
          );

        if (savedSettings && typeof savedSettings === "object") {
          return [
            {
              id: Date.now(),
              title: "Notification settings updated",
              message:
                "Your preference changes were saved successfully.",
              time: "just now",
              unread: false,
            },
          ];
        }

        return [
          {
            id: 1,
            title: "Membership expiring",
            message:
              "A member subscription will expire soon.",
            time: "10 min ago",
            unread: true,
          },
          {
            id: 2,
            title: "Payment received",
            message:
              "A membership payment was successfully recorded.",
            time: "1 hour ago",
            unread: true,
          },
          {
            id: 3,
            title: "Training session",
            message:
              "You have an upcoming training session.",
            time: "2 hours ago",
            unread: false,
          },
        ];
      } catch {
        return [
          {
            id: 1,
            title: "Membership expiring",
            message:
              "A member subscription will expire soon.",
            time: "10 min ago",
            unread: true,
          },
          {
            id: 2,
            title: "Payment received",
            message:
              "A membership payment was successfully recorded.",
            time: "1 hour ago",
            unread: true,
          },
          {
            id: 3,
            title: "Training session",
            message:
              "You have an upcoming training session.",
            time: "2 hours ago",
            unread: false,
          },
        ];
      }
    });

  /* =========================================================
     THEME
  ========================================================= */

  useEffect(() => {
    const handleThemeChange = (event) => {
      const selected =
        event?.detail?.preference ||
        event?.detail?.theme ||
        "dark";

      setTheme(selected);
    };

    const handleNotificationSync = () => {
      try {
        const saved =
          JSON.parse(
            localStorage.getItem(
              "dynamics_dashboard_notifications"
            ) || "[]"
          );

        if (Array.isArray(saved) && saved.length) {
          setNotifications(saved);
        }
      } catch {
        // ignore invalid storage state
      }
    };

    window.addEventListener(
      "dynamics-theme-change",
      handleThemeChange
    );

    window.addEventListener(
      "dynamics-notification-settings-change",
      handleNotificationSync
    );

    window.addEventListener(
      "dynamics-admin-notification",
      handleNotificationSync
    );

    return () => {
      window.removeEventListener(
        "dynamics-theme-change",
        handleThemeChange
      );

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
    const nextTheme =
      theme === "dark"
        ? "light"
        : "dark";

    setTheme(nextTheme);

    localStorage.setItem(
      "dynamics_appearance",
      nextTheme
    );

    const root = document.documentElement;

    root.dataset.theme = nextTheme;

    root.classList.toggle(
      "dynamics-light",
      nextTheme === "light"
    );

    root.style.colorScheme = nextTheme;

    window.dispatchEvent(
      new CustomEvent(
        "dynamics-theme-change",
        {
          detail: {
            theme: nextTheme,
            preference: nextTheme,
          },
        }
      )
    );
  };

  /* =========================================================
     NOTIFICATIONS
  ========================================================= */

  const unreadCount =
    notifications.filter(
      (item) => item.unread
    ).length;

  const markAllRead = () => {
    setNotifications((previous) => {
      const updated = previous.map((item) => ({
        ...item,
        unread: false,
      }));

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
        item.id === id
          ? {
              ...item,
              unread: false,
            }
          : item
      );

      localStorage.setItem(
        "dynamics_dashboard_notifications",
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  /* =========================================================
     LOGOUT
  ========================================================= */

  const handleLogout = () => {
    setUserMenuOpen(false);

    logout();

    navigate("/login", {
      replace: true,
    });
  };

  /* =========================================================
     INITIALS
  ========================================================= */

  const initials =
    `${user?.firstName?.[0] || ""}${
      user?.lastName?.[0] || ""
    }`.toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[0.06] bg-[#111318]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      {/* LEFT */}

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() =>
            setMobileOpen(true)
          }
          className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white lg:hidden"
        >
          <Menu size={21} />
        </button>

        {/* SEARCH */}

        <div className="hidden h-10 w-[310px] items-center gap-3 rounded-xl border border-white/[0.06] bg-[#20232a] px-4 md:flex">
          <Search
            size={17}
            className="text-zinc-500"
          />

          <input
            placeholder="Find something here..."
            className="w-full bg-transparent text-xs text-white outline-none placeholder:text-zinc-600"
          />
        </div>
      </div>

      {/* RIGHT */}

      <div className="flex items-center gap-3">
        {/* THEME */}

        <button
          type="button"
          onClick={toggleTheme}
          title="Toggle appearance"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.06] bg-[#20232a] text-zinc-400 transition hover:text-white"
        >
          {theme === "dark" ? (
            <Sun size={17} />
          ) : (
            <Moon size={17} />
          )}
        </button>

        {/* NOTIFICATIONS */}

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationOpen(
                (previous) => !previous
              );
              setUserMenuOpen(false);
            }}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.06] bg-[#20232a] text-zinc-400 transition hover:text-white"
          >
            <Bell size={18} />

            {unreadCount > 0 && (
              <>
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#ff6500]" />

                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff6500] px-1 text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              </>
            )}
          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-12 z-50 w-[350px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1d2027] shadow-2xl shadow-black/40">
              {/* HEADER */}

              <div className="flex items-center justify-between border-b border-white/[0.06] p-4">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Notifications
                  </h3>

                  <p className="mt-1 text-[11px] text-zinc-500">
                    {unreadCount} unread
                  </p>
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-[11px] font-medium text-[#ff6500] hover:text-[#ff751a]"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* LIST */}

              <div className="max-h-[360px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell
                      size={28}
                      className="mx-auto text-zinc-600"
                    />

                    <p className="mt-3 text-sm text-zinc-400">
                      No notifications
                    </p>
                  </div>
                ) : (
                  notifications.map(
                    (notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() =>
                          markNotificationRead(
                            notification.id
                          )
                        }
                        className={`flex w-full gap-3 border-b border-white/[0.04] p-4 text-left transition hover:bg-white/[0.04] ${
                          notification.unread
                            ? "bg-[#ff6500]/[0.04]"
                            : ""
                        }`}
                      >
                        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff6500]/10 text-[#ff6500]">
                          <Bell size={15} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-white">
                              {
                                notification.title
                              }
                            </p>

                            {notification.unread && (
                              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff6500]" />
                            )}
                          </div>

                          <p className="mt-1 text-[11px] leading-5 text-zinc-500">
                            {
                              notification.message
                            }
                          </p>

                          <p className="mt-1 text-[10px] text-zinc-600">
                            {
                              notification.time
                            }
                          </p>
                        </div>
                      </button>
                    )
                  )
                )}
              </div>

              {/* FOOTER */}

              <div className="border-t border-white/[0.06] p-3">
                <button
                  type="button"
                  onClick={() => {
                    setNotificationOpen(
                      false
                    );
                    navigate(
                      "/dashboard/settings"
                    );
                  }}
                  className="w-full rounded-lg py-2 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
                >
                  Notification settings
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="hidden h-8 w-px bg-white/[0.08] sm:block" />

        {/* USER */}

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen(
                (previous) => !previous
              );
              setNotificationOpen(false);
            }}
            className="flex items-center gap-3 rounded-xl px-1 py-1 transition hover:bg-white/[0.04]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff6500] text-xs font-bold text-white">
              {initials}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-[130px] truncate text-xs font-semibold text-white">
                {user?.firstName}{" "}
                {user?.lastName}
              </p>

              <p className="text-[10px] capitalize text-zinc-500">
                {user?.role}
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`hidden text-zinc-500 transition sm:block ${
                userMenuOpen
                  ? "rotate-180"
                  : ""
              }`}
            />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-12 z-50 w-[220px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1d2027] p-2 shadow-2xl shadow-black/40">
              <div className="border-b border-white/[0.06] px-3 py-3">
                <p className="truncate text-sm font-semibold text-white">
                  {user?.firstName}{" "}
                  {user?.lastName}
                </p>

                <p className="mt-1 truncate text-[11px] text-zinc-500">
                  {user?.email}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate(
                    "/dashboard/settings"
                  );
                }}
                className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-400 hover:bg-white/[0.04] hover:text-white"
              >
                <User size={16} />
                Profile
              </button>

              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate(
                    "/dashboard/settings"
                  );
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-400 hover:bg-white/[0.04] hover:text-white"
              >
                <Settings size={16} />
                Settings
              </button>

              <div className="my-1 border-t border-white/[0.06]" />

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-red-400 hover:bg-red-500/10"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
