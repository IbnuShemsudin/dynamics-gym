import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const SettingsContext = createContext(null);

const DEFAULT_NOTIFICATIONS = {
  enabled: true,
  membershipExpiry: true,
  payments: true,
  newMembers: true,
  trainingSessions: true,
  attendance: true,
};

const DEFAULT_APPEARANCE = "dark";

export const SettingsProvider = ({ children }) => {
  const [appearance, setAppearance] = useState(() => {
    return (
      localStorage.getItem("dynamicsAppearance") ||
      DEFAULT_APPEARANCE
    );
  });

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(
        "dynamicsNotifications"
      );

      return saved
        ? {
            ...DEFAULT_NOTIFICATIONS,
            ...JSON.parse(saved),
          }
        : DEFAULT_NOTIFICATIONS;
    } catch {
      return DEFAULT_NOTIFICATIONS;
    }
  });

  /*
  |--------------------------------------------------------------------------
  | SAVE APPEARANCE
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    localStorage.setItem(
      "dynamicsAppearance",
      appearance
    );

    const root = document.documentElement;

    if (appearance === "dark") {
      root.classList.add("dark");
    } else if (appearance === "light") {
      root.classList.remove("dark");
    } else {
      const systemDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;

      root.classList.toggle(
        "dark",
        systemDark
      );
    }
  }, [appearance]);

  /*
  |--------------------------------------------------------------------------
  | SAVE NOTIFICATIONS
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    localStorage.setItem(
      "dynamicsNotifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  /*
  |--------------------------------------------------------------------------
  | UPDATE NOTIFICATION
  |--------------------------------------------------------------------------
  */

  const updateNotification = (
    key,
    value
  ) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  /*
  |--------------------------------------------------------------------------
  | TOGGLE NOTIFICATIONS
  |--------------------------------------------------------------------------
  */

  const toggleNotifications = () => {
    setNotifications((previous) => ({
      ...previous,
      enabled: !previous.enabled,
    }));
  };

  const value = useMemo(
    () => ({
      appearance,
      setAppearance,

      notifications,
      setNotifications,
      updateNotification,
      toggleNotifications,
    }),
    [
      appearance,
      notifications,
    ]
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(
    SettingsContext
  );

  if (!context) {
    throw new Error(
      "useSettings must be used inside SettingsProvider"
    );
  }

  return context;
};

export default SettingsContext;