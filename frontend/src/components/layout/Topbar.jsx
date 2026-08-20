import {
  Bell,
  Menu,
  Search,
  ChevronDown,
  Moon,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const Topbar = ({ setMobileOpen }) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-white/[0.05] bg-[#17191e]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      
      {/* Search */}

      <div className="flex items-center gap-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="hidden h-11 w-[310px] items-center gap-3 rounded-xl border border-white/[0.06] bg-[#20232a] px-4 md:flex">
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

      {/* Right */}

      <div className="flex items-center gap-3">
        <button className="hidden h-10 w-10 items-center justify-center rounded-xl bg-[#20232a] text-zinc-400 hover:text-white sm:flex">
          <Moon size={17} />
        </button>

        <button className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#20232a] text-zinc-400 hover:text-white">
          <Bell size={18} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#ff6500]" />
        </button>

        <div className="hidden h-8 w-px bg-white/[0.08] sm:block" />

        <div className="flex items-center gap-3">
          <div className="hidden text-right md:block">
            <p className="text-xs font-semibold text-white">
              {user?.firstName}{" "}
              {user?.lastName}
            </p>

            <p className="mt-0.5 text-[10px] capitalize text-zinc-500">
              {user?.role}
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#ff6500]/30 bg-[#ff6500] text-xs font-bold text-white">
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </div>

          <ChevronDown
            size={15}
            className="hidden text-zinc-500 sm:block"
          />
        </div>
      </div>
    </header>
  );
};

export default Topbar;