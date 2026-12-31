import { NavLink } from "react-router-dom";
import {
  CalendarDays,
  Crown,
  Dumbbell,
  Home,
  User,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const PublicBottomNav = () => {
  const { user, isAuthenticated } = useAuth();

  const role = user?.role?.toLowerCase();
  const isStaff = ["admin", "manager", "receptionist"].includes(role);

  const accountPath = !isAuthenticated
    ? "/login"
    : isStaff
    ? "/dashboard"
    : "/member-dashboard";

  const accountLabel = !isAuthenticated ? "Account" : isStaff ? "Admin" : "Portal";

  const items = [
    { label: "Home", to: "/", icon: Home, end: true },
    { label: "Classes", to: "/classes", icon: CalendarDays },
    { label: "Workouts", to: "/workouts", icon: Dumbbell },
    { label: "Plans", to: "/membership", icon: Crown },
    { label: accountLabel, to: accountPath, icon: User },
  ];

  return (
    <nav
      aria-label="Gym app navigation"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#111318]/95 backdrop-blur-xl lg:hidden"
    >
      <div className="grid h-[64px] grid-cols-5 items-center px-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              end={Boolean(item.end)}
              className={({ isActive }) =>
                `relative flex h-full flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium transition active:scale-95 ${
                  isActive
                    ? "text-[#ff7a22]"
                    : "text-zinc-500 hover:text-zinc-200"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-0 h-[2.5px] w-7 rounded-b-full bg-[#ff6500] shadow-[0_0_8px_rgba(255,101,0,0.7)]" />
                  )}
                  <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                  <span className="leading-none">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default PublicBottomNav;
