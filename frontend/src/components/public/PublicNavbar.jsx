import { useEffect, useState } from "react";

import {
  Menu,
  X,
  Dumbbell,
  ArrowRight,
  Home,
  Info,
  Target,
  Crown,
  Mail,
  LogIn,
  UserPlus,
  Image,
} from "lucide-react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

const NAVBAR_HEIGHT = 76;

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
      setScrolled(window.scrollY > 30);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // ============================================================
  // CLOSE MOBILE MENU WHEN ROUTE CHANGES
  // ============================================================

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // ============================================================
  // HANDLE HASH NAVIGATION
  // ============================================================

  useEffect(() => {
    if (location.pathname !== "/") {
      return;
    }

    if (!location.hash) {
      return;
    }

    const id = location.hash.substring(1);

    const timer = setTimeout(() => {
      const element = document.getElementById(id);

      if (!element) {
        console.warn(`Section #${id} was not found.`);
        return;
      }

      const top =
        element.getBoundingClientRect().top +
        window.scrollY -
        NAVBAR_HEIGHT;

      window.scrollTo({
        top,
        behavior: "smooth",
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  // ============================================================
  // SCROLL TO SECTION
  // ============================================================

  const scrollToSection = (id) => {
    setMobileOpen(false);

    // Already on homepage
    if (location.pathname === "/") {
      const element = document.getElementById(id);

      if (!element) {
        console.warn(`Section #${id} was not found.`);
        return;
      }

      const top =
        element.getBoundingClientRect().top +
        window.scrollY -
        NAVBAR_HEIGHT;

      navigate(`/#${id}`, {
        replace: true,
      });

      requestAnimationFrame(() => {
        window.scrollTo({
          top,
          behavior: "smooth",
        });
      });

      return;
    }

    // Coming from another page
    navigate(`/#${id}`);
  };

  // ============================================================
  // HOME
  // ============================================================

  const handleHome = () => {
    setMobileOpen(false);

    if (location.pathname === "/") {
      navigate("/", {
        replace: true,
      });

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    navigate("/");
  };

  // ============================================================
  // LOGIN
  // ============================================================

  const handleLogin = () => {
    setMobileOpen(false);
    navigate("/login");
  };

  // ============================================================
  // REGISTER
  // ============================================================

  const handleRegister = () => {
    setMobileOpen(false);
    navigate("/register");
  };

  // ============================================================
  // GALLERY
  // ============================================================

  const handleGallery = () => {
    setMobileOpen(false);
    navigate("/gallery");
  };

  // ============================================================
  // NAVIGATION ITEMS
  // ============================================================

  const navItems = [
    {
      label: "Home",
      icon: Home,
      type: "home",
      path: "/",
    },

    {
      label: "About",
      icon: Info,
      type: "section",
      id: "about",
    },

    {
      label: "Programs",
      icon: Target,
      type: "section",
      id: "programs",
    },

    {
      label: "Gallery",
      icon: Image,
      type: "page",
      path: "/gallery",
    },

    {
      label: "Membership",
      icon: Crown,
      type: "page",
      path: "/membership",
    },

    {
      label: "Contact",
      icon: Mail,
      type: "section",
      id: "contact",
    },
  ];

  // ============================================================
  // ACTIVE STATES
  // ============================================================

  const isSectionActive = (id) => {
    return (
      location.pathname === "/" &&
      location.hash === `#${id}`
    );
  };

  const isHomeActive = () => {
    return (
      location.pathname === "/" &&
      !location.hash
    );
  };

  // ============================================================
  // DESKTOP NAV ITEM
  // ============================================================

  const renderDesktopItem = (item) => {
    if (item.type === "home") {
      return (
        <button
          key={item.label}
          type="button"
          onClick={handleHome}
          className={`
            text-sm
            transition-colors
            duration-200
            ${
              isHomeActive()
                ? "text-[#E7AE4F]"
                : "text-white/65 hover:text-white"
            }
          `}
        >
          {item.label}
        </button>
      );
    }

    if (item.type === "page") {
      return (
        <button
          key={item.label}
          type="button"
          onClick={() => {
            setMobileOpen(false);
            navigate(item.path);
          }}
          className={`
            text-sm
            transition-colors
            duration-200
            ${
              location.pathname === item.path
                ? "text-[#E7AE4F]"
                : "text-white/65 hover:text-white"
            }
          `}
        >
          {item.label}
        </button>
      );
    }

    return (
      <button
        key={item.label}
        type="button"
        onClick={() => scrollToSection(item.id)}
        className={`
          text-sm
          transition-colors
          duration-200
          ${
            isSectionActive(item.id)
              ? "text-[#E7AE4F]"
              : "text-white/65 hover:text-white"
          }
        `}
      >
        {item.label}
      </button>
    );
  };

  // ============================================================
  // MOBILE NAV ITEM
  // ============================================================

  const renderMobileItem = (item) => {
    const Icon = item.icon;

    if (item.type === "home") {
      return (
        <button
          key={item.label}
          type="button"
          onClick={handleHome}
          className={`
            flex
            w-full
            items-center
            gap-3
            px-4
            py-3
            text-left
            text-sm
            transition-colors
            duration-200
            ${
              isHomeActive()
                ? "bg-[#E7AE4F]/10 text-[#E7AE4F]"
                : "text-white/70 hover:bg-white/[0.04] hover:text-white"
            }
          `}
        >
          <Icon size={17} />
          {item.label}
        </button>
      );
    }

    if (item.type === "page") {
      return (
        <button
          key={item.label}
          type="button"
          onClick={() => {
            setMobileOpen(false);
            navigate(item.path);
          }}
          className={`
            flex
            w-full
            items-center
            gap-3
            px-4
            py-3
            text-left
            text-sm
            transition-colors
            duration-200
            ${
              location.pathname === item.path
                ? "bg-[#E7AE4F]/10 text-[#E7AE4F]"
                : "text-white/70 hover:bg-white/[0.04] hover:text-white"
            }
          `}
        >
          <Icon size={17} />
          {item.label}
        </button>
      );
    }

    return (
      <button
        key={item.label}
        type="button"
        onClick={() => scrollToSection(item.id)}
        className={`
          flex
          w-full
          items-center
          gap-3
          px-4
          py-3
          text-left
          text-sm
          transition-colors
          duration-200
          ${
            isSectionActive(item.id)
              ? "bg-[#E7AE4F]/10 text-[#E7AE4F]"
              : "text-white/70 hover:bg-white/[0.04] hover:text-white"
          }
        `}
      >
        <Icon size={17} />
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
        duration-300
        ${
          scrolled
            ? `
              border-b
              border-white/[0.08]
              bg-[#080808]/95
              shadow-[0_10px_30px_rgba(0,0,0,0.25)]
              backdrop-blur-xl
            `
            : "bg-black/20 backdrop-blur-sm"
        }
      `}
    >

      {/* ======================================================
          MAIN NAVBAR
      ====================================================== */}

      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">

        <div className="flex h-[76px] items-center justify-between">

          {/* ==================================================
              LOGO
          ================================================== */}

          <button
            type="button"
            onClick={handleHome}
            aria-label="Go to Dynamics Gym home"
            className="group flex items-center gap-3"
          >

            <div className="flex h-9 w-9 items-center justify-center">
              <Dumbbell
                size={25}
                strokeWidth={1.8}
                className="
                  text-[#E7AE4F]
                  transition-transform
                  duration-300
                  group-hover:scale-110
                "
              />
            </div>

            <div className="flex flex-col text-left leading-none">

              <span className="font-serif text-xl tracking-wide text-[#F5F1E8]">
                DYNAMICS
              </span>

              <span className="mt-1 text-[9px] tracking-[0.35em] text-[#E7AE4F]">
                FITNESS CLUB
              </span>

            </div>

          </button>

          {/* ==================================================
              DESKTOP NAV
          ================================================== */}

          <nav
            className="hidden items-center gap-7 lg:flex"
            aria-label="Main navigation"
          >
            {navItems.map(renderDesktopItem)}
          </nav>

          {/* ==================================================
              DESKTOP ACTIONS
          ================================================== */}

          <div className="hidden items-center gap-5 md:flex">

            <button
              type="button"
              onClick={handleLogin}
              className={`
                inline-flex
                items-center
                gap-2
                text-sm
                transition-colors
                duration-200
                ${
                  location.pathname === "/login"
                    ? "text-[#E7AE4F]"
                    : "text-white/70 hover:text-white"
                }
              `}
            >
              <LogIn size={15} />
              Member Login
            </button>

            <button
              type="button"
              onClick={handleRegister}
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
                transition-all
                duration-300
                hover:bg-[#F0BB5E]
                hover:shadow-[0_0_20px_rgba(231,174,79,0.25)]
              "
            >

              <UserPlus size={15} />

              Join Dynamics

              <ArrowRight
                size={15}
                className="
                  transition-transform
                  duration-300
                  group-hover:translate-x-1
                "
              />

            </button>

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
              setMobileOpen((prev) => !prev)
            }
            className="
              flex
              h-10
              w-10
              items-center
              justify-center
              text-white
              transition-colors
              hover:text-[#E7AE4F]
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

          <nav
            className="flex flex-col gap-1"
            aria-label="Mobile navigation"
          >
            {navItems.map(renderMobileItem)}
          </nav>

          {/* MOBILE ACTIONS */}

          <div
            className="
              mt-5
              flex
              flex-col
              gap-3
              border-t
              border-white/[0.08]
              pt-5
            "
          >

            <button
              type="button"
              onClick={handleLogin}
              className="
                flex
                w-full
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
            </button>

            <button
              type="button"
              onClick={handleRegister}
              className="
                flex
                w-full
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
            </button>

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