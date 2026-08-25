import {
  ArrowDown,
  ArrowRight,
  Dumbbell,
  Check,
  Sparkles,
} from "lucide-react";

import { Link } from "react-router-dom";

import PublicNavbar from "../../components/public/PublicNavbar";

const Home = () => {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#080808] text-[#F5F1E8] selection:bg-[#E7AE4F] selection:text-black">

      <PublicNavbar />

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="relative flex min-h-screen items-center justify-center overflow-hidden">

        {/* BACKGROUND IMAGE WITH ZOOM EFFECT */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-105"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2200&q=90')",
          }}
        />

        {/* DARK OVERLAYS & RADIAL SPOTLIGHT */}
        <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-[#080808]" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-black/80" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(231,174,79,0.08)_0%,transparent_65%)] pointer-events-none" />

        {/* BACKGROUND GEOMETRIC GRID ACCENT */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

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

            {/* MAIN HEADING */}
            <h1 className="font-serif text-5xl leading-[0.92] tracking-[-0.03em] sm:text-6xl md:text-7xl lg:text-[96px]">

              <span className="block text-[#F5F1E8] drop-shadow-md">
                Elevate Your
              </span>

              <span className="block italic text-transparent bg-clip-text bg-gradient-to-r from-[#F2BD62] via-[#E7AE4F] to-[#C48827] drop-shadow-[0_4px_25px_rgba(231,174,79,0.2)]">
                Performance
              </span>

            </h1>

            {/* DESCRIPTION */}
            <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-white/60 sm:text-lg font-light tracking-wide">
              Where world-class training meets exceptional
              atmosphere. A premium fitness experience
              designed for people who refuse to settle for
              ordinary.
            </p>

            {/* BUTTONS */}
            <div className="mt-12 flex flex-col items-center justify-center gap-5 sm:flex-row">

              <Link
                to="/register"
                className="group relative inline-flex min-w-[200px] items-center justify-center gap-3 overflow-hidden bg-[#E7AE4F] px-8 py-4 text-sm font-bold tracking-wider uppercase text-black transition-all duration-300 hover:bg-[#F2BD62] hover:shadow-[0_0_30px_rgba(231,174,79,0.4)] hover:scale-[1.02] active:scale-[0.98]"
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
                onClick={() =>
                  document
                    .getElementById("about")
                    ?.scrollIntoView({
                      behavior: "smooth",
                    })
                }
                className="group inline-flex min-w-[180px] items-center justify-center gap-3 border border-white/10 bg-white/[0.03] px-8 py-4 text-sm font-medium tracking-wider uppercase text-white/80 backdrop-blur-md transition-all duration-300 hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
              >
                Discover More

                <ArrowDown
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-y-1 text-[#E7AE4F]"
                />
              </button>

            </div>

          </div>

        </div>

        {/* SCROLL INDICATOR */}
        <div className="absolute bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 pointer-events-none">

          <span className="text-[9px] uppercase tracking-[0.5em] text-white/40 font-medium">
            Scroll
          </span>

          <div className="h-10 w-px bg-gradient-to-b from-[#E7AE4F] via-[#E7AE4F]/50 to-transparent animate-pulse" />

        </div>

      </section>

      {/* =====================================================
          ABOUT
      ===================================================== */}

      <section
        id="about"
        className="relative px-6 py-28 sm:px-10 sm:py-36 lg:px-16"
      >

        <div className="mx-auto max-w-[1300px]">

          <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-24">

            {/* IMAGE */}
            <div className="relative group">

              <div className="relative aspect-[4/5] overflow-hidden rounded-sm border border-white/10 bg-white/[0.02]">

                <img
                  src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1000&q=85"
                  alt="Dynamics Gym training"
                  className="h-full w-full object-cover grayscale-[10%] transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-transparent opacity-60" />

              </div>

              {/* GOLD FRAME ACCENTS */}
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

              <h2 className="font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl tracking-tight">

                Training
                <br />

                <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-[#F2BD62] to-[#E7AE4F]">
                  without compromise.
                </span>

              </h2>

              <p className="mt-8 text-base leading-8 text-white/60 font-light">
                Dynamics Gym is built around one simple
                idea: your environment should push you
                toward becoming better.
              </p>

              <p className="mt-4 text-base leading-8 text-white/60 font-light">
                From serious strength training to
                personalised coaching, every detail has
                been designed to help you train harder,
                move better and perform at your highest
                level.
              </p>

              <div className="mt-10">

                <Link
                  to="/register"
                  className="group inline-flex items-center gap-3 text-sm font-semibold tracking-wider uppercase text-[#E7AE4F] transition-all duration-300 hover:text-[#F2BD62]"
                >
                  <span className="border-b border-[#E7AE4F]/30 pb-1 transition-all duration-300 group-hover:border-[#E7AE4F]">
                    Discover Dynamics
                  </span>
                  <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1.5" />
                </Link>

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
        className="px-6 py-28 sm:px-10 sm:py-36 lg:px-16"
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

              <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight">
                Train with
                <span className="italic text-[#E7AE4F]">
                  {" "}purpose.
                </span>
              </h2>

            </div>

            <p className="max-w-md text-base leading-7 text-white/50 font-light">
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
        className="relative overflow-hidden px-6 py-28 sm:px-10 sm:py-36 lg:px-16"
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

            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E7AE4F]/10 border border-[#E7AE4F]/20 mb-6 text-[#E7AE4F] shadow-[0_0_20px_rgba(231,174,79,0.15)]">
              <Sparkles size={22} />
            </div>

            <div className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#E7AE4F]">
              Membership
            </div>

            <h2 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-7xl tracking-tight">

              Your next level
              <br />

              <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-[#F2BD62] via-[#E7AE4F] to-[#C48827]">
                starts here.
              </span>

            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-white/50 font-light">
              Choose the membership that fits your goals
              and become part of the Dynamics community.
            </p>

          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3 items-stretch">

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

      <section className="relative px-6 py-28 overflow-hidden">

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(231,174,79,0.05)_0%,transparent_60%)] pointer-events-none" />

        <div className="relative mx-auto max-w-[1100px] text-center">

          <div className="mx-auto mb-8 h-px w-16 bg-gradient-to-r from-transparent via-[#E7AE4F] to-transparent" />

          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight">

            Ready to become
            <br />

            <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-[#F2BD62] to-[#E7AE4F]">
              your strongest self?
            </span>

          </h2>

          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-white/50 font-light">
            Your journey starts with one decision.
            Make it count.
          </p>

          <Link
            to="/register"
            className="group relative mt-10 inline-flex items-center gap-3 overflow-hidden bg-[#E7AE4F] px-9 py-4 text-sm font-bold tracking-wider uppercase text-black transition-all duration-300 hover:bg-[#F2BD62] hover:shadow-[0_0_30px_rgba(231,174,79,0.35)] hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="relative z-10 flex items-center gap-3">
              Become a Member
              <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1.5" />
            </span>
          </Link>

        </div>

      </section>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        id="contact"
        className="border-t border-white/10 bg-[#050505] px-6 sm:px-10 lg:px-16"
      >

        <div className="mx-auto max-w-[1300px] py-20">

          <div className="grid gap-12 md:grid-cols-4">

            {/* BRAND */}

            <div className="md:col-span-2">

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#E7AE4F]/10 border border-[#E7AE4F]/20 text-[#E7AE4F]">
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

              <p className="mt-6 max-w-md text-sm leading-7 text-white/40 font-light">
                A premium fitness environment built
                for people who take their performance
                seriously.
              </p>

              {/* SOCIAL ICONS */}

              <div className="mt-8 flex items-center gap-4">

                {/* INSTAGRAM */}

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

                {/* FACEBOOK */}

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
                  onClick={() =>
                    document
                      .getElementById("about")
                      ?.scrollIntoView({
                        behavior: "smooth",
                      })
                  }
                  className="text-left text-sm text-white/50 transition-colors duration-200 hover:text-white"
                >
                  About
                </button>

                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("programs")
                      ?.scrollIntoView({
                        behavior: "smooth",
                      })
                  }
                  className="text-left text-sm text-white/50 transition-colors duration-200 hover:text-white"
                >
                  Programs
                </button>

                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("membership")
                      ?.scrollIntoView({
                        behavior: "smooth",
                      })
                  }
                  className="text-left text-sm text-white/50 transition-colors duration-200 hover:text-white"
                >
                  Membership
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

              <div className="mt-6 flex flex-col gap-3.5 text-sm text-white/50 font-light">

                <span>
                  Addis Ababa, Ethiopia
                </span>

                <span className="hover:text-white/80 transition-colors">
                  +251 900 000 000
                </span>

                <span className="hover:text-white/80 transition-colors">
                  hello@dynamicsgym.com
                </span>

              </div>

            </div>

          </div>

          <div className="mt-16 flex flex-col justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/30 font-light sm:flex-row">

            <span>
              © {new Date().getFullYear()} Dynamics Gym.
              All rights reserved.
            </span>

            <span className="tracking-widest uppercase text-[10px] text-[#E7AE4F]/70 font-semibold">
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

const Stat = ({
  number,
  value,
  label,
}) => {
  return (
    <div className="group border-r border-white/10 px-8 py-12 last:border-r-0 transition-colors duration-300 hover:bg-white/[0.02]">

      <div className="mb-4 text-[10px] font-bold tracking-[0.3em] text-[#E7AE4F]">
        {number}
      </div>

      <div className="font-serif text-3xl sm:text-4xl tracking-tight text-white transition-transform duration-300 group-hover:translate-x-1">
        {value}
      </div>

      <div className="mt-2 text-xs text-white/40 font-light tracking-wide">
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

      <div className="absolute left-6 top-6 rounded-full border border-[#E7AE4F]/30 bg-black/50 backdrop-blur-md px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-[#E7AE4F]">
        {number}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-8 transition-transform duration-500 group-hover:translate-y-[-4px]">

        <h3 className="font-serif text-3xl text-white">
          {title}
        </h3>

        <p className="mt-3 max-w-sm text-sm leading-6 text-white/60 font-light">
          {description}
        </p>

        <div className="mt-6 flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#E7AE4F]">
          <span className="border-b border-[#E7AE4F]/30 pb-0.5 transition-all duration-300 group-hover:border-[#E7AE4F]">
            Explore Program
          </span>
          <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1.5" />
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
        <div className="absolute right-0 top-0 bg-[#E7AE4F] px-4 py-1.5 text-[9px] font-extrabold tracking-[0.25em] text-black uppercase shadow-md">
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

          <span className="ml-2 text-xs font-light text-white/40 uppercase tracking-wider">
            ETB / month
          </span>

        </div>

        <p className="mt-5 min-h-[64px] text-sm leading-6 text-white/50 font-light">
          {description}
        </p>

        <div className="my-6 border-t border-white/10" />

        <div className="space-y-3.5">

          {features.map((feature) => (
            <div
              key={feature}
              className="flex items-center gap-3 text-sm text-white/70 font-light"
            >
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E7AE4F]/10 text-[#E7AE4F]">
                <Check size={13} />
              </div>

              {feature}

            </div>
          ))}

        </div>

      </div>

      <Link
        to="/register"
        className={`group mt-10 flex w-full items-center justify-center gap-2 py-4 text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
          featured
            ? "bg-[#E7AE4F] text-black hover:bg-[#F2BD62] hover:shadow-[0_0_20px_rgba(231,174,79,0.3)]"
            : "border border-white/20 text-white hover:border-[#E7AE4F] hover:text-[#E7AE4F] hover:bg-[#E7AE4F]/5"
        }`}
      >
        Choose Plan
        <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
      </Link>

    </div>
  );
};

export default Home;