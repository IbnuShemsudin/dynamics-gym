import { NavLink } from "react-router-dom";
import {
  ClipboardCheck,
  LayoutDashboard,
  Menu,
  Users,
  Wallet,
} from "lucide-react";

const MOBILE_ITEMS = [
  { label: "Home", to: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Members", to: "/dashboard/members", icon: Users },
  { label: "Check-in", to: "/dashboard/attendance", icon: ClipboardCheck },
  { label: "Payments", to: "/dashboard/payments", icon: Wallet },
];

const MobileBottomNav = ({ onOpenMenu }) => {
  return (
    <nav
      aria-label="Mobile navigation"
      className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.08] bg-[#161920]/95 backdrop-blur-xl lg:hidden"
    >
      <div className="grid h-[64px] grid-cols-5 items-center px-1">
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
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

        <button
          type="button"
          onClick={onOpenMenu}
          className="flex h-full flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-zinc-500 transition hover:text-zinc-200 active:scale-95"
        >
          <Menu size={20} strokeWidth={1.8} />
          <span className="leading-none">More</span>
        </button>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
