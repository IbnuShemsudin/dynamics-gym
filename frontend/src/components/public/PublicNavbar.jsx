import { useEffect, useState } from "react";
import {
  Menu,
  X,
  Dumbbell,
  ArrowRight,
  Home,
  Info,
  Target,
  Users,
  Crown,
  Mail,
  LogIn,
  UserPlus,
} from "lucide-react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

const PublicNavbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // ============================================================
  // SCROLL EFFECT
  // ============================================================

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // ============================================================
  // HANDLE HASH NAVIGATION
  // ============================================================

  useEffect(() => {
    if (location.pathname !== "/") {
      return;
    }

    const hash = location.hash;

    if (!hash) {
      return;
    }

    const id = hash.replace("#", "");

    // Wait until homepage content has rendered
    const timer = setTimeout(() => {
      const element = document.getElementById(id);

      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  // ============================================================
  // CLOSE MOBILE MENU
  // ============================================================

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  // ============================================================
  // SCROLL TO SECTION
  // ============================================================

  const scrollToSection = (id) => {
    setMobileOpen(false);

    // Already on homepage
    if (location.pathname === "/") {
      const element = document.getElementById(id);

      if (element) {
        window.history.replaceState(
          null,
          "",
          `/#${id}`
        );

        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

        return;
      }
    }

    // Navigate to homepage with hash
    navigate(`/#${id}`);
  };

  // ============================================================
  // HOME
  // ============================================================

  const handleHome = () => {
    setMobileOpen(false);

    if (location.pathname === "/") {
      window.history.replaceState(
        null,
        "",
        "/"
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    navigate("/");
  };

  // ============================================================
  // NAVIGATION ITEMS
  // ============================================================

  const navItems = [
    {
      label: "Home",
      icon: Home,
      action: handleHome,
    },

    {
      label: "About",
      icon: Info,
      section: "about",
    },

    {
      label: "Programs",
      icon: Target,
      section: "programs",
    },

    {
      label: "Trainers",
      icon: Users,
      section: "trainers",
    },

    {
      label: "Membership",
      icon: Crown,
      path: "/membership",
    },

    {
      label: "Contact",
      icon: Mail,
      section: "contact",
    },
  ];

  // ============================================================
  // RENDER NAV ITEM
  // ============================================================

  const renderNavItem = (item, mobile = false) => {
    const Icon = item.icon;

    const commonClass = mobile
      ? `
        flex
        w-full
        items-center
        gap-3
        px-4
        py-3
        text-left
        text-white/70
        transition
        hover:bg-white/[0.04]
        hover:text-white
      `
      : `
        flex
        items-center
        gap-2
        text-sm
        text-white/65
        transition
        hover:text-white
      `;

    // ==========================================================
    // NORMAL ROUTE
    // ==========================================================

    if (item.path) {
      const isActive =
        location.pathname === item.path;

      return (
        <Link
          key={item.label}
          to={item.path}
          onClick={() => setMobileOpen(false)}
          className={`
            ${commonClass}
            ${
              isActive
                ? "text-[#E7AE4F]"
                : ""
            }
          `}
        >
          {mobile && <Icon size={16} />}

          {item.label}
        </Link>
      );
    }

    // ==========================================================
    // SECTION
    // ==========================================================

    if (item.section) {
      return (
        <button
          key={item.label}
          type="button"
          onClick={() =>
            scrollToSection(item.section)
          }
          className={commonClass}
        >
          {mobile && <Icon size={16} />}

          {item.label}
        </button>
      );
    }

    // ==========================================================
    // HOME
    // ==========================================================

    return (
      <button
        key={item.label}
        type="button"
        onClick={item.action}
        className={commonClass}
      >
        {mobile && <Icon size={16} />}

        {item.label}
      </button>
    );
  };

  return (
    <header
      className={`
        fixed
        left-0
        right-0
        top-0
        z-50
        transition-all
        duration-500
        ${
          scrolled
            ? "border-b border-white/[0.08] bg-[#080808]/95 backdrop-blur-xl"
            : "bg-black/20"
        }
      `}
    >
      {/* ======================================================
          NAVBAR
      ====================================================== */}

      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">
        <div className="flex h-[76px] items-center justify-between">

          {/* ==================================================
              LOGO
          ================================================== */}

          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="group flex items-center gap-3"
          >
            <div className="relative flex h-9 w-9 items-center justify-center">
              <Dumbbell
                size={25}
                strokeWidth={1.8}
                className="text-[#E7AE4F] transition-transform group-hover:scale-110"
              />
            </div>

            <div className="flex flex-col leading-none">
              <span className="font-serif text-xl tracking-wide text-[#F5F1E8]">
                DYNAMICS
              </span>

              <span className="mt-1 text-[9px] tracking-[0.35em] text-[#E7AE4F]">
                FITNESS CLUB
              </span>
            </div>
          </Link>

          {/* ==================================================
              DESKTOP NAVIGATION
          ================================================== */}

          <nav className="hidden items-center gap-7 lg:flex">
            {navItems.map((item) =>
              renderNavItem(item)
            )}
          </nav>

          {/* ==================================================
              DESKTOP ACTIONS
          ================================================== */}

          <div className="hidden items-center gap-5 md:flex">

            {/* LOGIN */}

            <Link
              to="/login"
              className={`
                inline-flex
                items-center
                gap-2
                text-sm
                transition
                ${
                  location.pathname === "/login"
                    ? "text-[#E7AE4F]"
                    : "text-white/70 hover:text-white"
                }
              `}
            >
              <LogIn size={15} />

              Member Login
            </Link>

            {/* REGISTER */}

            <Link
              to="/register"
              className="
                group
                inline-flex
                items-center
                gap-2
                rounded-sm
                bg-[#E7AE4F]
                px-5
                py-3
                text-sm
                font-semibold
                text-black
                transition
                hover:bg-[#F0BB5E]
              "
            >
              <UserPlus size={15} />

              Join Dynamics

              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>

          {/* ==================================================
              MOBILE BUTTON
          ================================================== */}

          <button
            type="button"
            aria-label={
              mobileOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            onClick={() =>
              setMobileOpen(
                (prev) => !prev
              )
            }
            className="
              flex
              h-10
              w-10
              items-center
              justify-center
              text-white
              md:hidden
            "
          >
            {mobileOpen ? (
              <X size={24} />
            ) : (
              <Menu size={24} />
            )}
          </button>
        </div>
      </div>

      {/* ======================================================
          MOBILE MENU
      ====================================================== */}

      <div
        className={`
          overflow-hidden
          transition-all
          duration-300
          md:hidden
          ${
            mobileOpen
              ? "max-h-[700px] opacity-100"
              : "max-h-0 opacity-0"
          }
        `}
      >
        <div
          className="
            border-t
            border-white/[0.06]
            bg-[#080808]/98
            px-6
            py-6
            backdrop-blur-xl
          "
        >

          {/* NAVIGATION */}

          <div className="flex flex-col gap-1">
            {navItems.map((item) =>
              renderNavItem(item, true)
            )}
          </div>

          {/* ACTIONS */}

          <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.08] pt-5">

            <Link
              to="/login"
              onClick={() =>
                setMobileOpen(false)
              }
              className="
                flex
                items-center
                justify-center
                gap-2
                border
                border-white/[0.1]
                py-3
                text-sm
                text-white/80
                transition
                hover:border-white/[0.2]
                hover:text-white
              "
            >
              <LogIn size={16} />

              Member Login
            </Link>

            <Link
              to="/register"
              onClick={() =>
                setMobileOpen(false)
              }
              className="
                flex
                items-center
                justify-center
                gap-2
                bg-[#E7AE4F]
                py-3
                text-sm
                font-semibold
                text-black
                transition
                hover:bg-[#F0BB5E]
              "
            >
              <UserPlus size={16} />

              Join Dynamics

              <ArrowRight size={15} />
            </Link>
          </div>

          {/* BRAND */}

          <div
            className="
              mt-6
              flex
              items-center
              justify-center
              gap-2
              text-[9px]
              uppercase
              tracking-[0.3em]
              text-white/20
            "
          >
            <Dumbbell
              size={13}
              className="text-[#E7AE4F]/50"
            />

            Train. Perform. Evolve.
          </div>
        </div>
      </div>
    </header>
  );
};

export default PublicNavbar;