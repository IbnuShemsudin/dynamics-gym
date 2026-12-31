
import {
  ArrowDown,
  ArrowRight,
  Calculator,
  CalendarDays,
  Clock,
  Crown,
  Dumbbell,
  Check,
  Image,
  Sparkles,
  Timer,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import PublicNavbar from "../../components/public/PublicNavbar";

const NAVBAR_HEIGHT = 76;

const Home = () => {
  const navigate = useNavigate();

  // ============================================================
  // SCROLL TO SECTION
  // ============================================================

  const scrollToSection = (id) => {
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
  };

  // ============================================================
  // NAVIGATE TO SECTION
  // ============================================================

  const navigateToSection = (id) => {
    // Already on homepage
    if (window.location.pathname === "/") {
      window.history.replaceState(null, "", `/#${id}`);

      requestAnimationFrame(() => {
        scrollToSection(id);
      });

      return;
    }

    // Coming from another page
    navigate(`/#${id}`);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#080808] text-[#F5F1E8] selection:bg-[#E7AE4F] selection:text-black">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <PublicNavbar />

      {/* =====================================================
          HERO
      ===================================================== */}

      <section
        id="home"
        className="relative flex min-h-screen items-center justify-center overflow-hidden"
      >
        {/* BACKGROUND */}

       {/* =====================================================
    HERO BACKGROUND VIDEO
===================================================== */}
{/* HERO BACKGROUND CONTAINER (lightweight poster on mobile, video on desktop) */}
<div className="absolute inset-0 overflow-hidden bg-[#080808]">
  <img
    src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80"
    alt="Dynamics Gym training floor"
    className="h-full w-full object-cover object-center md:hidden"
  />
  <video
    className="hidden h-full w-full object-cover object-center md:block"
    autoPlay
    muted
    loop
    playsInline
    preload="metadata"
    poster="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2200&q=90"
  >
    <source src="/videos/gym-hero.mp4" type="video/mp4" />
    Your browser does not support the video tag.
  </video>

  {/* BALANCED OVERLAYS (Lightened to keep video visible) */}
  <div className="absolute inset-0 bg-black/40" />
  <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-[#080808]" />
  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(231,174,79,0.06)_0%,transparent_70%)]" />
</div>

        {/* OVERLAYS */}

        <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />

        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-[#080808]" />

        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-black/80" />

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(231,174,79,0.08)_0%,transparent_65%)]" />

        {/* GRID */}

        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

        {/* HERO CONTENT */}

        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 pt-28 sm:px-10 lg:px-16">
          <div className="mx-auto max-w-4xl text-center">

            {/* EYEBROW */}

            <div className="mb-8 flex items-center justify-center gap-4">

              <span className="h-px w-12 bg-gradient-to-r from-transparent via-[#E7AE4F] to-[#E7AE4F]" />

              <span className="rounded-full border border-[#E7AE4F]/20 bg-[#E7AE4F]/10 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.45em] text-[#E7AE4F] shadow-[0_0_15px_rgba(231,174,79,0.15)] sm:text-xs">
                Premium Fitness Experience
              </span>

              <span className="h-px w-12 bg-gradient-to-l from-transparent via-[#E7AE4F] to-[#E7AE4F]" />

            </div>

            {/* HEADING */}

            <h1 className="font-serif text-5xl leading-[0.92] tracking-[-0.03em] sm:text-6xl md:text-7xl lg:text-[96px]">

              <span className="block text-[#F5F1E8] drop-shadow-md">
                Elevate Your
              </span>

              <span className="block bg-gradient-to-r from-[#F2BD62] via-[#E7AE4F] to-[#C48827] bg-clip-text italic text-transparent drop-shadow-[0_4px_25px_rgba(231,174,79,0.2)]">
                Performance
              </span>

            </h1>

            {/* DESCRIPTION */}

            <p className="mx-auto mt-8 max-w-2xl text-base font-light leading-8 tracking-wide text-white/60 sm:text-lg">
              Where world-class training meets exceptional
              atmosphere. A premium fitness experience
              designed for people who refuse to settle for
              ordinary.
            </p>

            {/* BUTTONS */}

            <div className="mt-12 flex flex-col items-center justify-center gap-5 sm:flex-row">

              <Link
                to="/membership"
                className="group relative inline-flex min-w-[200px] items-center justify-center gap-3 overflow-hidden bg-[#E7AE4F] px-8 py-4 text-sm font-bold uppercase tracking-wider text-black transition-all duration-300 hover:scale-[1.02] hover:bg-[#F2BD62] hover:shadow-[0_0_30px_rgba(231,174,79,0.4)] active:scale-[0.98]"
              >
                <span className="relative z-10 flex items-center gap-3">
                  Explore Memberships

                  <ArrowRight
                    size={17}
                    className="transition-transform duration-300 group-hover:translate-x-1.5"
                  />
                </span>
              </Link>

              <button
                type="button"
                onClick={() => navigateToSection("about")}
                className="group inline-flex min-w-[180px] items-center justify-center gap-3 border border-white/10 bg-white/[0.03] px-8 py-4 text-sm font-medium uppercase tracking-wider text-white/80 backdrop-blur-md transition-all duration-300 hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
              >
                Discover More

                <ArrowDown
                  size={16}
                  className="text-[#E7AE4F] transition-transform duration-300 group-hover:translate-y-1"
                />
              </button>

            </div>

          </div>
        </div>

        {/* SCROLL INDICATOR */}

        <button
          type="button"
          onClick={() => navigateToSection("about")}
          className="absolute bottom-10 left-1/2 flex -translate-x-1/2 cursor-pointer flex-col items-center gap-3"
          aria-label="Scroll to about section"
        >
          <span className="text-[9px] font-medium uppercase tracking-[0.5em] text-white/40">
            Scroll
          </span>

          <div className="h-10 w-px animate-pulse bg-gradient-to-b from-[#E7AE4F] via-[#E7AE4F]/50 to-transparent" />
        </button>
      </section>

      {/* =====================================================
          MOBILE APP QUICK-LAUNCH HUB
      ===================================================== */}
      <section className="relative z-10 border-y border-white/[0.06] bg-[#161920]/70 px-4 py-8 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-[1300px]">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff8133]">
                Dynamics App Hub
              </p>
              <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">
                Everything you need to train
              </h2>
            </div>

            {(() => {
              const hour = new Date().getHours();
              const isOpen = hour >= 5 && hour < 22;
              return (
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                    isOpen
                      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
                      : "border-zinc-500/25 bg-zinc-500/10 text-zinc-400"
                  }`}
                >
                  <Clock size={12} />
                  {isOpen ? "Open Now · 5 AM – 10 PM" : "Closed · Opens 5 AM"}
                </span>
              );
            })()}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { title: "Classes", desc: "Weekly schedule", to: "/classes", icon: CalendarDays },
              { title: "Workouts", desc: "Guided plans", to: "/workouts", icon: Dumbbell },
              { title: "Rest Timer", desc: "Set countdown", to: "/workouts?tab=timer", icon: Timer },
              { title: "BMI & Macros", desc: "Daily targets", to: "/workouts?tab=calculator", icon: Calculator },
              { title: "Memberships", desc: "Plans & pricing", to: "/membership", icon: Crown },
              { title: "Gallery", desc: "Our facility", to: "/gallery", icon: Image },
            ].map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.title}
                  to={tile.to}
                  className="group flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#1d2027] p-4 transition active:scale-[0.98] hover:border-[#ff6500]/40 hover:bg-[#22262e]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff6500]/12 text-[#ff8133] transition group-hover:bg-[#ff6500] group-hover:text-white">
                    <Icon size={18} />
                  </div>
                  <div className="mt-4">
                    <p className="text-sm font-bold text-white">{tile.title}</p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">{tile.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          ABOUT
      ===================================================== */}

      <section
        id="about"
        className="relative scroll-mt-24 px-6 py-28 sm:px-10 sm:py-36 lg:px-16"
      >
        <div className="mx-auto max-w-[1300px]">

          <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-24">

            {/* IMAGE */}

            <div className="group relative">

              <div className="relative aspect-[4/5] overflow-hidden rounded-sm border border-white/10 bg-white/[0.02]">

                <img
                  src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1000&q=85"
                  alt="Dynamics Gym training"
                  className="h-full w-full object-cover grayscale-[10%] transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-transparent opacity-60" />

              </div>

              <div className="pointer-events-none absolute -bottom-4 -right-4 h-32 w-32 border-b-2 border-r-2 border-[#E7AE4F] transition-all duration-500 group-hover:-bottom-6 group-hover:-right-6" />

              <div className="pointer-events-none absolute -left-4 -top-4 h-32 w-32 border-l-2 border-t-2 border-[#E7AE4F] transition-all duration-500 group-hover:-left-6 group-hover:-top-6" />

            </div>

            {/* CONTENT */}

            <div>

              <div className="mb-6 flex items-center gap-3">

                <span className="h-px w-8 bg-[#E7AE4F]" />

                <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#E7AE4F]">
                  The Dynamics Standard
                </span>

              </div>

              <h2 className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl lg:text-6xl">

                Training
                <br />

                <span className="bg-gradient-to-r from-[#F2BD62] to-[#E7AE4F] bg-clip-text italic text-transparent">
                  without compromise.
                </span>

              </h2>

              <p className="mt-8 text-base font-light leading-8 text-white/60">
                Dynamics Gym is built around one simple
                idea: your environment should push you
                toward becoming better.
              </p>

              <p className="mt-4 text-base font-light leading-8 text-white/60">
                From serious strength training to
                personalised coaching, every detail has
                been designed to help you train harder,
                move better and perform at your highest
                level.
              </p>

              <div className="mt-10">

                <button
                  type="button"
                  onClick={() => navigateToSection("programs")}
                  className="group inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-wider text-[#E7AE4F] transition-all duration-300 hover:text-[#F2BD62]"
                >
                  <span className="border-b border-[#E7AE4F]/30 pb-1 transition-all duration-300 group-hover:border-[#E7AE4F]">
                    Discover Dynamics
                  </span>

                  <ArrowRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1.5"
                  />
                </button>

              </div>

            </div>

          </div>
        </div>
      </section>

      {/* =====================================================
          STATS
      ===================================================== */}

      <section className="border-y border-white/10 bg-white/[0.01]">

        <div className="mx-auto grid max-w-[1300px] grid-cols-2 lg:grid-cols-4">

          <Stat
            number="01"
            value="Premium"
            label="Training Environment"
          />

          <Stat
            number="02"
            value="Expert"
            label="Personal Coaching"
          />

          <Stat
            number="03"
            value="24/7"
            label="Member Access"
          />

          <Stat
            number="04"
            value="Elite"
            label="Fitness Experience"
          />

        </div>

      </section>

      {/* =====================================================
          PROGRAMS
      ===================================================== */}

      <section
        id="programs"
        className="scroll-mt-24 px-6 py-28 sm:px-10 sm:py-36 lg:px-16"
      >
        <div className="mx-auto max-w-[1300px]">

          <div className="mb-16 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

            <div>

              <div className="mb-5 flex items-center gap-3">

                <span className="h-px w-8 bg-[#E7AE4F]" />

                <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#E7AE4F]">
                  Training Programs
                </span>

              </div>

              <h2 className="font-serif text-4xl tracking-tight sm:text-5xl lg:text-6xl">
                Train with{" "}
                <span className="italic text-[#E7AE4F]">
                  purpose.
                </span>
              </h2>

            </div>

            <p className="max-w-md text-base font-light leading-7 text-white/50">
              Whether you're building strength,
              improving conditioning or transforming
              your body, we have a program designed
              around your goals.
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-3">

            <ProgramCard
              number="01"
              title="Strength"
              description="Build serious strength with structured resistance training and expert guidance."
              image="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1000&q=85"
            />

            <ProgramCard
              number="02"
              title="Performance"
              description="Improve power, speed, conditioning and athletic performance."
              image="https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=1000&q=85"
            />

            <ProgramCard
              number="03"
              title="Personal Training"
              description="One-on-one coaching built around your body, goals and lifestyle."
              image="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1000&q=85"
            />

          </div>

        </div>
      </section>

      {/* =====================================================
          MEMBERSHIP
      ===================================================== */}

      <section
        id="membership"
        className="relative scroll-mt-24 overflow-hidden px-6 py-28 sm:px-10 sm:py-36 lg:px-16"
      >

        <div
          className="absolute inset-0 bg-cover bg-center opacity-15"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=2200&q=85')",
          }}
        />

        <div className="absolute inset-0 bg-[#080808]/90" />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(231,174,79,0.06)_0%,transparent_70%)]" />

        <div className="relative mx-auto max-w-[1150px]">

          <div className="text-center">

            <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#E7AE4F]/20 bg-[#E7AE4F]/10 text-[#E7AE4F] shadow-[0_0_20px_rgba(231,174,79,0.15)]">
              <Sparkles size={22} />
            </div>

            <div className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#E7AE4F]">
              Membership
            </div>

            <h2 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl lg:text-7xl">

              Your next level
              <br />

              <span className="bg-gradient-to-r from-[#F2BD62] via-[#E7AE4F] to-[#C48827] bg-clip-text italic text-transparent">
                starts here.
              </span>

            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base font-light leading-8 text-white/50">
              Choose the membership that fits your goals
              and become part of the Dynamics community.
            </p>

          </div>

          <div className="mt-16 grid items-stretch gap-6 md:grid-cols-3">

            <MembershipCard
              title="Essential"
              price="1,500"
              description="For members who want access to a premium training environment."
              features={[
                "Full gym access",
                "Modern equipment",
                "Locker facilities",
              ]}
            />

            <MembershipCard
              featured
              title="Performance"
              price="2,500"
              description="For members who want more structure and support."
              features={[
                "Full gym access",
                "Personal fitness assessment",
                "Training guidance",
                "Priority support",
              ]}
            />

            <MembershipCard
              title="Elite"
              price="4,500"
              description="The complete Dynamics experience with personal coaching."
              features={[
                "Full gym access",
                "Personal training",
                "Custom training plan",
                "Priority booking",
              ]}
            />

          </div>

        </div>
      </section>

      {/* =====================================================
          CTA
      ===================================================== */}

      <section className="relative overflow-hidden px-6 py-28">

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(231,174,79,0.05)_0%,transparent_60%)]" />

        <div className="relative mx-auto max-w-[1100px] text-center">

          <div className="mx-auto mb-8 h-px w-16 bg-gradient-to-r from-transparent via-[#E7AE4F] to-transparent" />

          <h2 className="font-serif text-4xl tracking-tight sm:text-5xl lg:text-6xl">

            Ready to become
            <br />

            <span className="bg-gradient-to-r from-[#F2BD62] to-[#E7AE4F] bg-clip-text italic text-transparent">
              your strongest self?
            </span>

          </h2>

          <p className="mx-auto mt-6 max-w-xl text-base font-light leading-7 text-white/50">
            Your journey starts with one decision.
            Make it count.
          </p>

          <Link
            to="/register"
            className="group relative mt-10 inline-flex items-center gap-3 overflow-hidden bg-[#E7AE4F] px-9 py-4 text-sm font-bold uppercase tracking-wider text-black transition-all duration-300 hover:scale-[1.02] hover:bg-[#F2BD62] hover:shadow-[0_0_30px_rgba(231,174,79,0.35)] active:scale-[0.98]"
          >
            <span className="relative z-10 flex items-center gap-3">

              Become a Member

              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1.5"
              />

            </span>
          </Link>

        </div>
      </section>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        id="contact"
        className="scroll-mt-24 border-t border-white/10 bg-[#050505] px-6 sm:px-10 lg:px-16"
      >

        <div className="mx-auto max-w-[1300px] py-20">

          <div className="grid gap-12 md:grid-cols-4">

            {/* BRAND */}

            <div className="md:col-span-2">

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-sm border border-[#E7AE4F]/20 bg-[#E7AE4F]/10 text-[#E7AE4F]">
                  <Dumbbell size={24} />
                </div>

                <div>

                  <div className="font-serif text-xl tracking-wider">
                    DYNAMICS
                  </div>

                  <div className="text-[9px] font-bold tracking-[0.35em] text-[#E7AE4F]">
                    FITNESS CLUB
                  </div>

                </div>

              </div>

              <p className="mt-6 max-w-md text-sm font-light leading-7 text-white/40">
                A premium fitness environment built
                for people who take their performance
                seriously.
              </p>

              {/* SOCIAL */}

              <div className="mt-8 flex items-center gap-4">

                <a
                  href="#"
                  aria-label="Instagram"
                  className="flex h-10 w-10 items-center justify-center border border-white/10 bg-white/[0.02] text-white/70 transition-all duration-300 hover:border-[#E7AE4F]/50 hover:bg-[#E7AE4F]/10 hover:text-[#E7AE4F]"
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect
                      x="3"
                      y="3"
                      width="18"
                      height="18"
                      rx="5"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="4"
                    />
                    <circle
                      cx="17.5"
                      cy="6.5"
                      r="1"
                      fill="currentColor"
                      stroke="none"
                    />
                  </svg>
                </a>

                <a
                  href="#"
                  aria-label="Facebook"
                  className="flex h-10 w-10 items-center justify-center border border-white/10 bg-white/[0.02] text-white/70 transition-all duration-300 hover:border-[#E7AE4F]/50 hover:bg-[#E7AE4F]/10 hover:text-[#E7AE4F]"
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M14 8h3V4h-3c-3.314 0-5 1.686-5 5v3H6v4h3v8h4v-8h3.2l.8-4H13V9c0-.668.332-1 1-1Z" />
                  </svg>
                </a>

              </div>
            </div>

            {/* NAVIGATION */}

            <div>

              <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E7AE4F]">
                Explore
              </h3>

              <div className="mt-6 flex flex-col gap-3.5">

                <button
                  type="button"
                  onClick={() => navigateToSection("home")}
                  className="text-left text-sm text-white/50 transition-colors hover:text-white"
                >
                  Home
                </button>

                <button
                  type="button"
                  onClick={() => navigateToSection("about")}
                  className="text-left text-sm text-white/50 transition-colors hover:text-white"
                >
                  About
                </button>

                <button
                  type="button"
                  onClick={() => navigateToSection("programs")}
                  className="text-left text-sm text-white/50 transition-colors hover:text-white"
                >
                  Programs
                </button>

                <button
                  type="button"
                  onClick={() => navigateToSection("membership")}
                  className="text-left text-sm text-white/50 transition-colors hover:text-white"
                >
                  Membership
                </button>

                <button
                  type="button"
                  onClick={() => navigateToSection("contact")}
                  className="text-left text-sm text-white/50 transition-colors hover:text-white"
                >
                  Contact
                </button>

                <Link
                  to="/login"
                  className="text-sm text-white/50 transition-colors duration-200 hover:text-white"
                >
                  Member Login
                </Link>

              </div>
            </div>

            {/* CONTACT */}

            <div>

              <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E7AE4F]">
                Contact
              </h3>

              <div className="mt-6 flex flex-col gap-3.5 text-sm font-light text-white/50">

                <span>
                  Addis Ababa, Ethiopia
                </span>

                <span className="transition-colors hover:text-white/80">
                  +251 900 000 000
                </span>

                <span className="transition-colors hover:text-white/80">
                  hello@dynamicsgym.com
                </span>

              </div>

            </div>

          </div>

          {/* COPYRIGHT */}

          <div className="mt-16 flex flex-col justify-between gap-4 border-t border-white/10 pt-8 text-xs font-light text-white/30 sm:flex-row">

            <span>
              © {new Date().getFullYear()} Dynamics Gym.
              All rights reserved.
            </span>

            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#E7AE4F]/70">
              Train. Perform. Evolve.
            </span>

          </div>

        </div>
      </footer>
    </div>
  );
};

/* ============================================================
   STAT
============================================================ */

const Stat = ({ number, value, label }) => {
  return (
    <div className="group border-r border-white/10 px-8 py-12 transition-colors duration-300 last:border-r-0 hover:bg-white/[0.02]">

      <div className="mb-4 text-[10px] font-bold tracking-[0.3em] text-[#E7AE4F]">
        {number}
      </div>

      <div className="font-serif text-3xl tracking-tight text-white transition-transform duration-300 group-hover:translate-x-1 sm:text-4xl">
        {value}
      </div>

      <div className="mt-2 text-xs font-light tracking-wide text-white/40">
        {label}
      </div>

    </div>
  );
};

/* ============================================================
   PROGRAM CARD
============================================================ */

const ProgramCard = ({
  number,
  title,
  description,
  image,
}) => {
  return (
    <div className="group relative h-[520px] overflow-hidden rounded-sm border border-white/10 bg-[#080808]">

      <img
        src={image}
        alt={title}
        className="absolute inset-0 h-full w-full object-cover grayscale-[20%] transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/10 transition-opacity duration-500 group-hover:opacity-90" />

      <div className="absolute left-6 top-6 rounded-full border border-[#E7AE4F]/30 bg-black/50 px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-[#E7AE4F] backdrop-blur-md">
        {number}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-8 transition-transform duration-500 group-hover:-translate-y-1">

        <h3 className="font-serif text-3xl text-white">
          {title}
        </h3>

        <p className="mt-3 max-w-sm text-sm font-light leading-6 text-white/60">
          {description}
        </p>

        <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E7AE4F]">

          <span className="border-b border-[#E7AE4F]/30 pb-0.5 transition-all duration-300 group-hover:border-[#E7AE4F]">
            Explore Program
          </span>

          <ArrowRight
            size={14}
            className="transition-transform duration-300 group-hover:translate-x-1.5"
          />

        </div>

      </div>
    </div>
  );
};

/* ============================================================
   MEMBERSHIP CARD
============================================================ */

const MembershipCard = ({
  title,
  price,
  description,
  features,
  featured = false,
}) => {
  return (
    <div
      className={`relative flex flex-col justify-between border p-8 transition-all duration-500 ${
        featured
          ? "border-[#E7AE4F] bg-gradient-to-b from-[#E7AE4F]/[0.12] via-[#E7AE4F]/[0.04] to-transparent shadow-[0_0_40px_rgba(231,174,79,0.12)] md:-translate-y-2"
          : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
      }`}
    >

      {featured && (
        <div className="absolute right-0 top-0 bg-[#E7AE4F] px-4 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.25em] text-black shadow-md">
          Most Popular
        </div>
      )}

      <div>

        <h3 className="font-serif text-2xl tracking-wide text-white">
          {title}
        </h3>

        <div className="mt-6 flex items-baseline">

          <span className="text-4xl font-bold tracking-tight text-white">
            {price}
          </span>

          <span className="ml-2 text-xs font-light uppercase tracking-wider text-white/40">
            ETB / month
          </span>

        </div>

        <p className="mt-5 min-h-[64px] text-sm font-light leading-6 text-white/50">
          {description}
        </p>

        <div className="my-6 border-t border-white/10" />

        <div className="space-y-3.5">

          {features.map((feature) => (
            <div
              key={feature}
              className="flex items-center gap-3 text-sm font-light text-white/70"
            >

              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E7AE4F]/10 text-[#E7AE4F]">
                <Check size={13} />
              </div>

              {feature}

            </div>
          ))}

        </div>

        <Link
          to="/register"
          className={`group mt-10 flex w-full items-center justify-center gap-2 py-4 text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
            featured
              ? "bg-[#E7AE4F] text-black hover:bg-[#F2BD62] hover:shadow-[0_0_20px_rgba(231,174,79,0.3)]"
              : "border border-white/20 text-white hover:border-[#E7AE4F] hover:bg-[#E7AE4F]/5 hover:text-[#E7AE4F]"
          }`}
        >
          Choose Plan

          <ArrowRight
            size={15}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </Link>

      </div>
    </div>
  );
};

export default Home;