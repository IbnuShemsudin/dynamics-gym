import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  ShieldCheck,
  Lock,
  LogOut,
  Mail,
  Phone,
  Save,
  Eye,
  EyeOff,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Bell,
  Moon,
  Sun,
  Monitor,
  Smartphone,
  Megaphone,
  CreditCard,
  CalendarDays,
  MessageSquare,
  Check,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  getProfile,
  changePassword,
  logoutUser,
  updateProfileSettings,
} from "../api/settingsApi";

const DEFAULT_NOTIFICATIONS = {
  push: true,
  membershipExpiry: true,
  payment: true,
  attendance: false,
  training: true,
  announcements: true,
};

const DEFAULT_APPEARANCE = "dark";

const Settings = () => {
  const navigate = useNavigate();

  const {
    user: authUser,
    setUser,
    logout,
  } = useAuth();

  const [profile, setProfile] = useState(null);

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingPassword, setSavingPassword] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [activeSection, setActiveSection] = useState("profile");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [notifications, setNotifications] = useState(
    DEFAULT_NOTIFICATIONS
  );

  const [appearance, setAppearance] = useState(
    DEFAULT_APPEARANCE
  );

  /* =========================================================
     LOAD SAVED SETTINGS
  ========================================================= */

  useEffect(() => {
    const savedNotifications = localStorage.getItem(
      "dynamics_notifications"
    );

    const savedAppearance = localStorage.getItem(
      "dynamics_appearance"
    );

    if (savedNotifications) {
      try {
        setNotifications({
          ...DEFAULT_NOTIFICATIONS,
          ...JSON.parse(savedNotifications),
        });
      } catch {
        setNotifications(DEFAULT_NOTIFICATIONS);
      }
    }

    if (savedAppearance) {
      setAppearance(savedAppearance);
      applyAppearance(savedAppearance);
    } else {
      applyAppearance(DEFAULT_APPEARANCE);
    }
  }, []);

  /* =========================================================
     APPEARANCE
  ========================================================= */

  const applyAppearance = (value) => {
    const root = document.documentElement;

    let actualTheme = value;

    if (value === "system") {
      actualTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches
        ? "dark"
        : "light";
    }

    root.dataset.theme = actualTheme;

    root.classList.toggle(
      "dynamics-light",
      actualTheme === "light"
    );

    root.style.colorScheme = actualTheme;

    window.dispatchEvent(
      new CustomEvent("dynamics-theme-change", {
        detail: {
          theme: actualTheme,
          preference: value,
        },
      })
    );
  };

  const handleAppearanceChange = async (value) => {
    setAppearance(value);

    localStorage.setItem(
      "dynamics_appearance",
      value
    );

    applyAppearance(value);

    try {
      await updateProfileSettings({
        appearance: value,
      });
    } catch (error) {
      console.warn("Failed to persist appearance:", error);
    }

    showMessage(
      `Appearance changed to ${
        value === "system"
          ? "System"
          : value === "dark"
          ? "Dark"
          : "Light"
      }.`,
      "success"
    );
  };

  /* =========================================================
     NOTIFICATIONS
  ========================================================= */

  const handleNotificationToggle = async (key) => {
    setNotifications((previous) => {
      const updated = {
        ...previous,
        [key]: !previous[key],
      };

      localStorage.setItem(
        "dynamics_notifications",
        JSON.stringify(updated)
      );

      window.dispatchEvent(
        new CustomEvent("dynamics-notification-settings-change", {
          detail: updated,
        })
      );

      const payload = {
        notificationPreferences: updated,
      };

      updateProfileSettings(payload).catch((err) => {
        console.warn("Failed to persist notification preferences:", err);
      });

      return updated;
    });
  };

  /* =========================================================
     MESSAGE
  ========================================================= */

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);

    window.clearTimeout(
      showMessage.timeout
    );

    showMessage.timeout = window.setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 3000);
  };

  /* =========================================================
     LOAD PROFILE
  ========================================================= */

  const loadProfile = async () => {
    try {
      setLoadingProfile(true);

      const response = await getProfile();

      console.log(
        "SETTINGS PROFILE RESPONSE:",
        response
      );

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Unable to load profile."
        );
      }

      const currentUser =
        response?.data?.user ||
        response?.data ||
        null;

      if (!currentUser) {
        throw new Error(
          "User information was not returned."
        );
      }

      setProfile(currentUser);

      if (setUser) {
        setUser(currentUser);
      }

      localStorage.setItem(
        "user",
        JSON.stringify(currentUser)
      );
    } catch (error) {
      console.error(
        "PROFILE LOAD ERROR:",
        error
      );

      if (authUser) {
        setProfile(authUser);
      }

      showMessage(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to load your profile.",
        "error"
      );
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  /* =========================================================
     PASSWORD
  ========================================================= */

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setMessageType("");
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = passwordForm;

    if (!currentPassword) {
      showMessage(
        "Please enter your current password.",
        "error"
      );
      return;
    }

    if (!newPassword) {
      showMessage(
        "Please enter a new password.",
        "error"
      );
      return;
    }

    if (newPassword.length < 8) {
      showMessage(
        "New password must be at least 8 characters.",
        "error"
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage(
        "New password and confirmation do not match.",
        "error"
      );
      return;
    }

    if (currentPassword === newPassword) {
      showMessage(
        "New password must be different from your current password.",
        "error"
      );
      return;
    }

    try {
      setSavingPassword(true);

      const response = await changePassword({
        currentPassword,
        newPassword,
      });

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Unable to change password."
        );
      }

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      showMessage(
        response?.message ||
          "Password changed successfully. Please sign in again.",
        "success"
      );

      setTimeout(() => {
        logout();
        navigate("/login", {
          replace: true,
        });
      }, 1800);
    } catch (error) {
      console.error(
        "CHANGE PASSWORD ERROR:",
        error
      );

      showMessage(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to change password.",
        "error"
      );
    } finally {
      setSavingPassword(false);
    }
  };

  /* =========================================================
     LOGOUT
  ========================================================= */

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      try {
        await logoutUser();
      } catch (error) {
        console.warn(
          "Backend logout request failed:",
          error
        );
      }

      logout();

      navigate("/login", {
        replace: true,
      });
    } finally {
      setLoggingOut(false);
    }
  };

  /* =========================================================
     PROFILE DATA
  ========================================================= */

  const currentUser =
    profile || authUser || {};

  const firstName =
    currentUser?.firstName || "";

  const lastName =
    currentUser?.lastName || "";

  const fullName =
    `${firstName} ${lastName}`.trim() ||
    "Dynamics User";

  const email =
    currentUser?.email ||
    "Not available";

  const phone =
    currentUser?.phone ||
    "Not provided";

  const role =
    currentUser?.role ||
    "member";

  /* =========================================================
     PASSWORD INPUT
  ========================================================= */

  const PasswordInput = ({
    label,
    name,
    value,
    show,
    setShow,
    placeholder,
  }) => (
    <div>
      <label className="mb-2 block text-sm font-medium text-white/70">
        {label}
      </label>

      <div className="relative">
        <input
          type={show ? "text" : "password"}
          name={name}
          value={value}
          onChange={handlePasswordChange}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full rounded-xl border border-white/[0.08] bg-[#11151d] px-4 py-3 pr-12 text-white outline-none transition placeholder:text-white/25 focus:border-[#ff6500]/50 focus:ring-2 focus:ring-[#ff6500]/10"
        />

        <button
          type="button"
          onClick={() =>
            setShow((previous) => !previous)
          }
          className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
        >
          {show ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>
    </div>
  );

  /* =========================================================
     TOGGLE
  ========================================================= */

  const Toggle = ({
    enabled,
    onChange,
  }) => (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        enabled
          ? "bg-[#ff6500]"
          : "bg-white/10"
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
          enabled
            ? "left-6"
            : "left-1"
        }`}
      />
    </button>
  );

  /* =========================================================
     LOADING
  ========================================================= */

  if (loadingProfile) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            size={32}
            className="mx-auto animate-spin text-[#ff6500]"
          />

          <p className="mt-4 text-sm text-white/40">
            Loading your settings...
          </p>
        </div>
      </div>
    );
  }

  /* =========================================================
     UI
  ========================================================= */

  return (
    <>
      <style>{`
        html.dynamics-light {
          background: #f5f6f8;
        }

        html.dynamics-light body {
          background: #f5f6f8;
          color: #17191e;
        }

        html.dynamics-light .dynamics-settings-card {
          background: #ffffff !important;
          border-color: #e5e7eb !important;
        }

        html.dynamics-light .dynamics-settings-input {
          background: #f8f9fb !important;
          color: #17191e !important;
          border-color: #e5e7eb !important;
        }

        html.dynamics-light .dynamics-settings-muted {
          color: #6b7280 !important;
        }

        html.dynamics-light .dynamics-settings-title {
          color: #111827 !important;
        }

        html.dynamics-light .dynamics-settings-sidebar {
          background: #ffffff !important;
          border-color: #e5e7eb !important;
        }

        html.dynamics-light .dynamics-settings-option {
          background: #f8f9fb !important;
          border-color: #e5e7eb !important;
        }
      `}</style>

      <div className="space-y-6 p-4 sm:p-6 lg:p-8">
        {/* HEADER */}

        <div>
          <h1 className="dynamics-settings-title text-3xl font-bold text-white">
            Settings
          </h1>

          <p className="dynamics-settings-muted mt-2 text-sm text-white/40">
            Manage your profile, security,
            notifications, and appearance.
          </p>
        </div>

        {/* MESSAGE */}

        {message && (
          <div
            className={`flex items-start gap-3 rounded-xl border p-4 ${
              messageType === "success"
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                : "border-red-500/20 bg-red-500/10 text-red-400"
            }`}
          >
            {messageType === "success" ? (
              <CheckCircle2
                size={20}
                className="mt-0.5 shrink-0"
              />
            ) : (
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0"
              />
            )}

            <p className="text-sm">
              {message}
            </p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          {/* SIDEBAR */}

          <div className="dynamics-settings-sidebar h-fit rounded-2xl border border-white/[0.06] bg-[#11151d] p-3">
            <button
              onClick={() =>
                setActiveSection("profile")
              }
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                activeSection === "profile"
                  ? "bg-[#ff6500]/10 text-[#ff6500]"
                  : "text-white/50 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <User size={18} />
              Profile
            </button>

            <button
              onClick={() =>
                setActiveSection("security")
              }
              className={`mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                activeSection === "security"
                  ? "bg-[#ff6500]/10 text-[#ff6500]"
                  : "text-white/50 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <ShieldCheck size={18} />
              Security
            </button>

            <button
              onClick={() =>
                setActiveSection("notifications")
              }
              className={`mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                activeSection === "notifications"
                  ? "bg-[#ff6500]/10 text-[#ff6500]"
                  : "text-white/50 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <Bell size={18} />
              Notifications
            </button>

            <button
              onClick={() =>
                setActiveSection("appearance")
              }
              className={`mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                activeSection === "appearance"
                  ? "bg-[#ff6500]/10 text-[#ff6500]"
                  : "text-white/50 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <Moon size={18} />
              Appearance
            </button>

            <button
              onClick={() =>
                setActiveSection("account")
              }
              className={`mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                activeSection === "account"
                  ? "bg-red-500/10 text-red-400"
                  : "text-white/50 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <LogOut size={18} />
              Account
            </button>
          </div>

          {/* CONTENT */}

          <div>
            {/* =====================================================
                PROFILE
            ===================================================== */}

            {activeSection === "profile" && (
              <div className="dynamics-settings-card rounded-2xl border border-white/[0.06] bg-[#11151d] p-6">
                <div className="flex items-center gap-4 border-b border-white/[0.06] pb-6">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ff6500]/10 text-xl font-bold text-[#ff6500]">
                    {firstName
                      ?.charAt(0)
                      ?.toUpperCase() ||
                      "U"}
                  </div>

                  <div>
                    <h2 className="dynamics-settings-title text-xl font-semibold text-white">
                      {fullName}
                    </h2>

                    <p className="dynamics-settings-muted mt-1 text-sm text-white/40">
                      {role
                        .charAt(0)
                        .toUpperCase() +
                        role.slice(1)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="dynamics-settings-muted mb-2 block text-sm text-white/40">
                      First name
                    </label>

                    <div className="dynamics-settings-input rounded-xl border border-white/[0.06] bg-[#0b0e13] px-4 py-3 text-white">
                      {firstName ||
                        "Not provided"}
                    </div>
                  </div>

                  <div>
                    <label className="dynamics-settings-muted mb-2 block text-sm text-white/40">
                      Last name
                    </label>

                    <div className="dynamics-settings-input rounded-xl border border-white/[0.06] bg-[#0b0e13] px-4 py-3 text-white">
                      {lastName ||
                        "Not provided"}
                    </div>
                  </div>

                  <div>
                    <label className="dynamics-settings-muted mb-2 block text-sm text-white/40">
                      Email
                    </label>

                    <div className="dynamics-settings-input flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0b0e13] px-4 py-3 text-white">
                      <Mail
                        size={17}
                        className="text-white/30"
                      />
                      {email}
                    </div>
                  </div>

                  <div>
                    <label className="dynamics-settings-muted mb-2 block text-sm text-white/40">
                      Phone
                    </label>

                    <div className="dynamics-settings-input flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0b0e13] px-4 py-3 text-white">
                      <Phone
                        size={17}
                        className="text-white/30"
                      />
                      {phone}
                    </div>
                  </div>

                  <div>
                    <label className="dynamics-settings-muted mb-2 block text-sm text-white/40">
                      Account role
                    </label>

                    <div className="dynamics-settings-input rounded-xl border border-white/[0.06] bg-[#0b0e13] px-4 py-3 capitalize text-white">
                      {role}
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-[#ff6500]/10 bg-[#ff6500]/5 p-4">
                  <p className="text-sm text-[#ff6500]/80">
                    Profile information is currently
                    loaded from your authenticated
                    backend account.
                  </p>
                </div>
              </div>
            )}

            {/* =====================================================
                SECURITY
            ===================================================== */}

            {activeSection === "security" && (
              <div className="dynamics-settings-card rounded-2xl border border-white/[0.06] bg-[#11151d] p-6">
                <div className="flex items-center gap-3 border-b border-white/[0.06] pb-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff6500]/10 text-[#ff6500]">
                    <Lock size={20} />
                  </div>

                  <div>
                    <h2 className="dynamics-settings-title text-xl font-semibold text-white">
                      Change password
                    </h2>

                    <p className="dynamics-settings-muted mt-1 text-sm text-white/40">
                      Keep your Dynamics Gym
                      account secure.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleChangePassword}
                  className="mt-6 space-y-5"
                >
                  <PasswordInput
                    label="Current password"
                    name="currentPassword"
                    value={
                      passwordForm.currentPassword
                    }
                    show={
                      showCurrentPassword
                    }
                    setShow={
                      setShowCurrentPassword
                    }
                    placeholder="Enter current password"
                  />

                  <PasswordInput
                    label="New password"
                    name="newPassword"
                    value={
                      passwordForm.newPassword
                    }
                    show={
                      showNewPassword
                    }
                    setShow={
                      setShowNewPassword
                    }
                    placeholder="Enter new password"
                  />

                  <PasswordInput
                    label="Confirm new password"
                    name="confirmPassword"
                    value={
                      passwordForm.confirmPassword
                    }
                    show={
                      showConfirmPassword
                    }
                    setShow={
                      setShowConfirmPassword
                    }
                    placeholder="Confirm new password"
                  />

                  <div className="rounded-xl border border-white/[0.06] bg-[#0b0e13] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-white/40">
                      Password requirements
                    </p>

                    <ul className="mt-3 space-y-2 text-sm text-white/40">
                      <li>
                        • At least 8 characters
                      </li>
                      <li>
                        • Use a strong password
                      </li>
                      <li>
                        • Do not reuse your
                        current password
                      </li>
                    </ul>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      savingPassword
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#ff6500] px-5 py-3 font-semibold text-white transition hover:bg-[#ff751a] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {savingPassword ? (
                      <>
                        <RefreshCw
                          size={18}
                          className="animate-spin"
                        />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Change password
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* =====================================================
                NOTIFICATIONS
            ===================================================== */}

            {activeSection === "notifications" && (
              <div className="dynamics-settings-card rounded-2xl border border-white/[0.06] bg-[#11151d] p-6">
                <div className="flex items-center gap-3 border-b border-white/[0.06] pb-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff6500]/10 text-[#ff6500]">
                    <Bell size={20} />
                  </div>

                  <div>
                    <h2 className="dynamics-settings-title text-xl font-semibold text-white">
                      Notifications
                    </h2>

                    <p className="dynamics-settings-muted mt-1 text-sm text-white/40">
                      Choose what Dynamics Gym
                      should notify you about.
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-2">
                  {[
                    {
                      key: "push",
                      icon: Smartphone,
                      title: "Push notifications",
                      description:
                        "Receive important notifications in the dashboard.",
                    },
                    {
                      key: "membershipExpiry",
                      icon: CalendarDays,
                      title: "Membership expiry",
                      description:
                        "Get notified when member subscriptions are about to expire.",
                    },
                    {
                      key: "payment",
                      icon: CreditCard,
                      title: "Payment notifications",
                      description:
                        "Receive alerts for successful and failed payments.",
                    },
                    {
                      key: "attendance",
                      icon: Check,
                      title: "Attendance",
                      description:
                        "Receive updates about member check-ins and attendance.",
                    },
                    {
                      key: "training",
                      icon: CalendarDays,
                      title: "Training sessions",
                      description:
                        "Get reminders about upcoming training sessions.",
                    },
                    {
                      key: "announcements",
                      icon: Megaphone,
                      title: "Announcements",
                      description:
                        "Receive important gym announcements.",
                    },
                  ].map(
                    ({
                      key,
                      icon: Icon,
                      title,
                      description,
                    }) => (
                      <div
                        key={key}
                        className="dynamics-settings-option flex items-center gap-4 rounded-xl border border-white/[0.06] bg-[#0b0e13] p-4"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-white/50">
                          <Icon size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="dynamics-settings-title text-sm font-semibold text-white">
                            {title}
                          </h3>

                          <p className="dynamics-settings-muted mt-1 text-xs leading-5 text-white/40">
                            {description}
                          </p>
                        </div>

                        <Toggle
                          enabled={
                            notifications[key]
                          }
                          onChange={() =>
                            handleNotificationToggle(
                              key
                            )
                          }
                        />
                      </div>
                    )
                  )}
                </div>

                <div className="mt-6 rounded-xl border border-[#ff6500]/10 bg-[#ff6500]/5 p-4">
                  <p className="text-sm text-[#ff6500]/80">
                    Notification preferences are
                    saved automatically on this
                    device.
                  </p>
                </div>
              </div>
            )}

            {/* =====================================================
                APPEARANCE
            ===================================================== */}

            {activeSection === "appearance" && (
              <div className="dynamics-settings-card rounded-2xl border border-white/[0.06] bg-[#11151d] p-6">
                <div className="flex items-center gap-3 border-b border-white/[0.06] pb-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff6500]/10 text-[#ff6500]">
                    <Moon size={20} />
                  </div>

                  <div>
                    <h2 className="dynamics-settings-title text-xl font-semibold text-white">
                      Appearance
                    </h2>

                    <p className="dynamics-settings-muted mt-1 text-sm text-white/40">
                      Choose how Dynamics Gym
                      looks on your device.
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {[
                    {
                      value: "dark",
                      title: "Dark",
                      description:
                        "Dark interface",
                      icon: Moon,
                    },
                    {
                      value: "light",
                      title: "Light",
                      description:
                        "Bright interface",
                      icon: Sun,
                    },
                    {
                      value: "system",
                      title: "System",
                      description:
                        "Follow your device",
                      icon: Monitor,
                    },
                  ].map(
                    ({
                      value,
                      title,
                      description,
                      icon: Icon,
                    }) => {
                      const selected =
                        appearance === value;

                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() =>
                            handleAppearanceChange(
                              value
                            )
                          }
                          className={`relative rounded-2xl border p-5 text-left transition ${
                            selected
                              ? "border-[#ff6500] bg-[#ff6500]/10"
                              : "border-white/[0.06] bg-[#0b0e13] hover:border-white/20"
                          }`}
                        >
                          {selected && (
                            <div className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[#ff6500] text-white">
                              <Check
                                size={14}
                              />
                            </div>
                          )}

                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                              selected
                                ? "bg-[#ff6500] text-white"
                                : "bg-white/[0.05] text-white/50"
                            }`}
                          >
                            <Icon size={20} />
                          </div>

                          <h3 className="dynamics-settings-title mt-4 font-semibold text-white">
                            {title}
                          </h3>

                          <p className="dynamics-settings-muted mt-1 text-xs text-white/40">
                            {description}
                          </p>
                        </button>
                      );
                    }
                  )}
                </div>

                <div className="mt-6 rounded-xl border border-white/[0.06] bg-black/10 p-4">
                  <p className="text-sm text-white/50">
                    Your appearance preference is
                    saved automatically and restored
                    when you return.
                  </p>
                </div>
              </div>
            )}

            {/* =====================================================
                ACCOUNT
            ===================================================== */}

            {activeSection === "account" && (
              <div className="dynamics-settings-card rounded-2xl border border-white/[0.06] bg-[#11151d] p-6">
                <div className="flex items-center gap-3 border-b border-white/[0.06] pb-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                    <LogOut size={20} />
                  </div>

                  <div>
                    <h2 className="dynamics-settings-title text-xl font-semibold text-white">
                      Account
                    </h2>

                    <p className="dynamics-settings-muted mt-1 text-sm text-white/40">
                      Manage your current session.
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-red-500/10 bg-red-500/[0.03] p-5">
                  <h3 className="font-semibold text-white">
                    Sign out of Dynamics Gym
                  </h3>

                  <p className="mt-2 max-w-xl text-sm leading-6 text-white/40">
                    This will end your current
                    authenticated session on this
                    device.
                  </p>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3 font-semibold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loggingOut ? (
                      <>
                        <RefreshCw
                          size={18}
                          className="animate-spin"
                        />
                        Signing out...
                      </>
                    ) : (
                      <>
                        <LogOut size={18} />
                        Sign out
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Settings;
