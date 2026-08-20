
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
    <div className="min-h-screen overflow-x-hidden bg-[#080808] text-[#F5F1E8]">

      <PublicNavbar />

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="relative flex min-h-screen items-center overflow-hidden">

        {/* BACKGROUND IMAGE */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2200&q=90')",
          }}
        />

        {/* DARK OVERLAY */}
        <div className="absolute inset-0 bg-black/65" />

        {/* CINEMATIC GRADIENT */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/35 to-[#080808]" />

        {/* SIDE GRADIENT */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/50" />

        {/* HERO CONTENT */}
        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 pt-24 sm:px-10 lg:px-16">

          <div className="mx-auto max-w-4xl text-center">

            {/* EYEBROW */}
            <div className="mb-7 flex items-center justify-center gap-4">

              <span className="h-px w-10 bg-[#E7AE4F]" />

              <span className="text-[11px] font-medium uppercase tracking-[0.45em] text-[#E7AE4F] sm:text-xs">
                Premium Fitness Experience
              </span>

              <span className="h-px w-10 bg-[#E7AE4F]" />

            </div>

            {/* MAIN HEADING */}
            <h1 className="font-serif text-5xl leading-[0.95] tracking-[-0.03em] sm:text-6xl md:text-7xl lg:text-[92px]">

              <span className="block text-[#F5F1E8]">
                Elevate Your
              </span>

              <span className="block italic text-[#E7AE4F]">
                Performance
              </span>

            </h1>

            {/* DESCRIPTION */}
            <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-white/55 sm:text-lg">
              Where world-class training meets exceptional
              atmosphere. A premium fitness experience
              designed for people who refuse to settle for
              ordinary.
            </p>

            {/* BUTTONS */}
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">

              <Link
                to="/register"
                className="group inline-flex min-w-[190px] items-center justify-center gap-3 bg-[#E7AE4F] px-7 py-4 text-sm font-semibold text-black transition hover:bg-[#F2BD62]"
              >
                Explore Memberships

                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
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
                className="group inline-flex min-w-[170px] items-center justify-center gap-3 px-7 py-4 text-sm font-medium text-white/80 transition hover:text-white"
              >
                Discover More

                <ArrowDown
                  size={16}
                  className="transition-transform group-hover:translate-y-1"
                />
              </button>

            </div>

          </div>

        </div>

        {/* SCROLL INDICATOR */}
        <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3">

          <span className="text-[9px] uppercase tracking-[0.45em] text-white/35">
            Scroll
          </span>

          <div className="h-10 w-px bg-gradient-to-b from-[#E7AE4F] to-transparent" />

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
            <div className="relative">

              <div className="aspect-[4/5] overflow-hidden">

                <img
                  src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1000&q=85"
                  alt="Dynamics Gym training"
                  className="h-full w-full object-cover grayscale-[15%] transition-transform duration-700 hover:scale-105"
                />

              </div>

              {/* GOLD FRAME */}
              <div className="pointer-events-none absolute -bottom-5 -right-5 h-32 w-32 border-b border-r border-[#E7AE4F]/60" />

              <div className="pointer-events-none absolute -left-5 -top-5 h-32 w-32 border-l border-t border-[#E7AE4F]/60" />

            </div>

            {/* CONTENT */}
            <div>

              <div className="mb-6 flex items-center gap-3">

                <span className="h-px w-8 bg-[#E7AE4F]" />

                <span className="text-[10px] uppercase tracking-[0.35em] text-[#E7AE4F]">
                  The Dynamics Standard
                </span>

              </div>

              <h2 className="font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">

                Training
                <br />

                <span className="italic text-[#E7AE4F]">
                  without compromise.
                </span>

              </h2>

              <p className="mt-7 leading-8 text-white/50">
                Dynamics Gym is built around one simple
                idea: your environment should push you
                toward becoming better.
              </p>

              <p className="mt-5 leading-8 text-white/50">
                From serious strength training to
                personalised coaching, every detail has
                been designed to help you train harder,
                move better and perform at your highest
                level.
              </p>

              <div className="mt-9">

                <Link
                  to="/register"
                  className="inline-flex items-center gap-3 text-sm text-[#E7AE4F] transition hover:text-[#F2BD62]"
                >
                  Discover Dynamics
                  <ArrowRight size={16} />
                </Link>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          STATS
      ===================================================== */}

      <section className="border-y border-white/[0.07]">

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

          <div className="mb-14 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

            <div>

              <div className="mb-5 flex items-center gap-3">

                <span className="h-px w-8 bg-[#E7AE4F]" />

                <span className="text-[10px] uppercase tracking-[0.35em] text-[#E7AE4F]">
                  Training Programs
                </span>

              </div>

              <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl">
                Train with
                <span className="italic text-[#E7AE4F]">
                  {" "}purpose.
                </span>
              </h2>

            </div>

            <p className="max-w-md leading-7 text-white/45">
              Whether you're building strength,
              improving conditioning or transforming
              your body, we have a program designed
              around your goals.
            </p>

          </div>

          <div className="grid gap-5 md:grid-cols-3">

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
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=2200&q=85')",
          }}
        />

        <div className="absolute inset-0 bg-[#080808]/80" />

        <div className="relative mx-auto max-w-[1100px]">

          <div className="text-center">

            <Sparkles
              size={25}
              className="mx-auto mb-6 text-[#E7AE4F]"
            />

            <div className="text-[10px] uppercase tracking-[0.4em] text-[#E7AE4F]">
              Membership
            </div>

            <h2 className="mt-5 font-serif text-4xl sm:text-5xl lg:text-7xl">

              Your next level
              <br />

              <span className="italic text-[#E7AE4F]">
                starts here.
              </span>

            </h2>

            <p className="mx-auto mt-7 max-w-xl leading-8 text-white/50">
              Choose the membership that fits your goals
              and become part of the Dynamics community.
            </p>

          </div>

          <div className="mt-16 grid gap-5 md:grid-cols-3">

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

      <section className="px-6 py-28">

        <div className="mx-auto max-w-[1100px] text-center">

          <div className="mx-auto mb-8 h-px w-12 bg-[#E7AE4F]" />

          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl">

            Ready to become
            <br />

            <span className="italic text-[#E7AE4F]">
              your strongest self?
            </span>

          </h2>

          <p className="mx-auto mt-6 max-w-xl leading-7 text-white/45">
            Your journey starts with one decision.
            Make it count.
          </p>

          <Link
            to="/register"
            className="mt-9 inline-flex items-center gap-3 bg-[#E7AE4F] px-8 py-4 text-sm font-semibold text-black transition hover:bg-[#F2BD62]"
          >
            Become a Member
            <ArrowRight size={17} />
          </Link>

        </div>

      </section>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        id="contact"
        className="border-t border-white/[0.07] px-6 sm:px-10 lg:px-16"
      >

        <div className="mx-auto max-w-[1300px] py-16">

          <div className="grid gap-12 md:grid-cols-4">

            {/* BRAND */}

            <div className="md:col-span-2">

              <div className="flex items-center gap-3">

                <Dumbbell
                  size={27}
                  className="text-[#E7AE4F]"
                />

                <div>

                  <div className="font-serif text-xl">
                    DYNAMICS
                  </div>

                  <div className="text-[9px] tracking-[0.35em] text-[#E7AE4F]">
                    FITNESS CLUB
                  </div>

                </div>

              </div>

              <p className="mt-6 max-w-md text-sm leading-7 text-white/40">
                A premium fitness environment built
                for people who take their performance
                seriously.
              </p>

              {/* SOCIAL ICONS */}

              <div className="mt-7 flex items-center gap-4">

                {/* INSTAGRAM */}

                <a
                  href="#"
                  aria-label="Instagram"
                  className="flex h-10 w-10 items-center justify-center border border-white/[0.1] transition hover:border-[#E7AE4F]/50 hover:text-[#E7AE4F]"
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
                  className="flex h-10 w-10 items-center justify-center border border-white/[0.1] transition hover:border-[#E7AE4F]/50 hover:text-[#E7AE4F]"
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

              <h3 className="text-xs uppercase tracking-[0.25em] text-[#E7AE4F]">
                Explore
              </h3>

              <div className="mt-6 flex flex-col gap-4">

                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("about")
                      ?.scrollIntoView({
                        behavior: "smooth",
                      })
                  }
                  className="text-left text-sm text-white/45 transition hover:text-white"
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
                  className="text-left text-sm text-white/45 transition hover:text-white"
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
                  className="text-left text-sm text-white/45 transition hover:text-white"
                >
                  Membership
                </button>

                <Link
                  to="/login"
                  className="text-sm text-white/45 transition hover:text-white"
                >
                  Member Login
                </Link>

              </div>

            </div>

            {/* CONTACT */}

            <div>

              <h3 className="text-xs uppercase tracking-[0.25em] text-[#E7AE4F]">
                Contact
              </h3>

              <div className="mt-6 flex flex-col gap-4 text-sm text-white/45">

                <span>
                  Addis Ababa, Ethiopia
                </span>

                <span>
                  +251 900 000 000
                </span>

                <span>
                  hello@dynamicsgym.com
                </span>

              </div>

            </div>

          </div>

          <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/[0.07] pt-7 text-xs text-white/25 sm:flex-row">

            <span>
              © {new Date().getFullYear()} Dynamics Gym.
              All rights reserved.
            </span>

            <span>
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
    <div className="border-r border-white/[0.07] px-6 py-10 last:border-r-0">

      <div className="mb-4 text-[9px] tracking-[0.3em] text-[#E7AE4F]">
        {number}
      </div>

      <div className="font-serif text-2xl sm:text-3xl">
        {value}
      </div>

      <div className="mt-2 text-xs text-white/35">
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
    <div className="group relative h-[500px] overflow-hidden">

      <img
        src={image}
        alt={title}
        className="absolute inset-0 h-full w-full object-cover grayscale-[20%] transition-transform duration-700 group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

      <div className="absolute left-6 top-6 text-xs tracking-[0.2em] text-[#E7AE4F]">
        {number}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-7">

        <h3 className="font-serif text-3xl">
          {title}
        </h3>

        <p className="mt-3 max-w-sm text-sm leading-6 text-white/50">
          {description}
        </p>

        <div className="mt-6 flex items-center gap-2 text-xs text-[#E7AE4F]">
          Explore Program
          <ArrowRight size={14} />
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
      className={`relative border p-7 ${
        featured
          ? "border-[#E7AE4F]/60 bg-[#E7AE4F]/[0.06]"
          : "border-white/[0.09] bg-white/[0.02]"
      }`}
    >

      {featured && (
        <div className="absolute right-0 top-0 bg-[#E7AE4F] px-4 py-2 text-[9px] font-bold tracking-[0.2em] text-black">
          MOST POPULAR
        </div>
      )}

      <h3 className="font-serif text-2xl">
        {title}
      </h3>

      <div className="mt-6">

        <span className="text-3xl font-semibold">
          {price}
        </span>

        <span className="ml-2 text-xs text-white/35">
          ETB / month
        </span>

      </div>

      <p className="mt-5 min-h-[72px] text-sm leading-6 text-white/40">
        {description}
      </p>

      <div className="my-6 border-t border-white/[0.08]" />

      <div className="space-y-3">

        {features.map((feature) => (
          <div
            key={feature}
            className="flex items-center gap-3 text-sm text-white/55"
          >
            <Check
              size={15}
              className="text-[#E7AE4F]"
            />

            {feature}

          </div>
        ))}

      </div>

      <Link
        to="/register"
        className={`mt-8 flex w-full items-center justify-center gap-2 py-3.5 text-sm font-semibold transition ${
          featured
            ? "bg-[#E7AE4F] text-black hover:bg-[#F2BD62]"
            : "border border-white/[0.12] text-white hover:border-[#E7AE4F]/50 hover:text-[#E7AE4F]"
        }`}
      >
        Choose Plan
        <ArrowRight size={15} />
      </Link>

    </div>
  );
};

export default Home;

