import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Dumbbell,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";

import { login } from "../api/authApi";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();

  const { setAuthSession } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage("");
    setMessageType("");

    try {
      const cleanEmail = email.trim().toLowerCase();

      console.log("========== LOGIN START ==========");
      console.log("Email:", cleanEmail);

      const response = await login(
        cleanEmail,
        password
      );

      console.log(
        "LOGIN RESPONSE:",
        response
      );

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Invalid email or password."
        );
      }

      /*
      |--------------------------------------------------------------------------
      | GET AUTH DATA
      |--------------------------------------------------------------------------
      */

      const authData =
        response?.data || {};

      const accessToken =
        authData.accessToken ||
        response.accessToken ||
        response.token;

      const refreshToken =
        authData.refreshToken ||
        response.refreshToken ||
        null;

      const user =
        authData.user ||
        response.user ||
        null;

      /*
      |--------------------------------------------------------------------------
      | VALIDATE RESPONSE
      |--------------------------------------------------------------------------
      */

      if (!accessToken) {
        throw new Error(
          "Login succeeded, but no access token was returned by the server."
        );
      }

      if (!user) {
        throw new Error(
          "Login succeeded, but no user information was returned."
        );
      }

      const role =
        user?.role?.toLowerCase();

      console.log(
        "LOGGED IN USER:",
        user
      );

      console.log(
        "USER ROLE:",
        role
      );

      /*
      |--------------------------------------------------------------------------
      | TRAINER
      |--------------------------------------------------------------------------
      */

      if (role === "trainer") {
        setMessage(
          "Trainer accounts cannot access the management system. Please use the trainer portal."
        );

        setMessageType("error");

        return;
      }

      /*
      |--------------------------------------------------------------------------
      | SAVE AUTH SESSION
      |--------------------------------------------------------------------------
      */

      setAuthSession({
        accessToken,
        refreshToken,
        user,
      });

      console.log(
        "AUTH SESSION SAVED"
      );

      /*
      |--------------------------------------------------------------------------
      | SUCCESS MESSAGE
      |--------------------------------------------------------------------------
      */

      setMessage(
        `Welcome back, ${
          user.firstName || "Member"
        }!`
      );

      setMessageType("success");

      /*
      |--------------------------------------------------------------------------
      | ROLE BASED REDIRECT
      |--------------------------------------------------------------------------
      */

      if (
        role === "admin" ||
        role === "manager" ||
        role === "receptionist"
      ) {
        console.log(
          "REDIRECTING TO ADMIN DASHBOARD"
        );

        navigate("/dashboard", {
          replace: true,
        });

        return;
      }

      /*
      |--------------------------------------------------------------------------
      | MEMBER
      |--------------------------------------------------------------------------
      */

      if (role === "member") {
        console.log(
          "REDIRECTING TO PUBLIC WEBSITE"
        );

        navigate("/", {
          replace: true,
        });

        return;
      }

      /*
      |--------------------------------------------------------------------------
      | UNKNOWN ROLE
      |--------------------------------------------------------------------------
      */

      throw new Error(
        "Your account role is not configured. Please contact the administrator."
      );
    } catch (error) {
      console.error(
        "========== LOGIN ERROR =========="
      );

      console.error(error);

      console.error(
        "SERVER RESPONSE:",
        error?.response?.data
      );

      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error;

      setMessage(
        backendMessage ||
          error?.message ||
          "Could not connect to the server."
      );

      setMessageType("error");
    } finally {
      setLoading(false);

      console.log(
        "========== LOGIN END =========="
      );
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070707] text-[#F5F1E8]">

      {/* =========================================================
          BACKGROUND IMAGE
      ========================================================= */}

      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2200&q=90')",
        }}
      />

      {/* DARK OVERLAY */}

      <div className="absolute inset-0 bg-black/80" />

      <div className="absolute inset-0 bg-gradient-to-br from-black via-black/70 to-[#080808]" />

      {/* GOLD GLOW */}

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E7AE4F]/[0.07] blur-[120px]" />

      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#E7AE4F]/[0.05] blur-[100px]" />

      {/* GRID */}

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,#000_50%,transparent_100%)]" />

      {/* =========================================================
          TOP BAR
      ========================================================= */}

      <div className="absolute left-0 right-0 top-0 z-20">

        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-6 sm:px-10 lg:px-16">

          {/* LOGO */}

          <button
            type="button"
            onClick={() => navigate("/")}
            className="group flex items-center gap-3"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#E7AE4F]/25 bg-[#E7AE4F]/10 text-[#E7AE4F] backdrop-blur-md transition-all duration-300 group-hover:border-[#E7AE4F]/50 group-hover:bg-[#E7AE4F]/15">

              <Dumbbell
                size={21}
                strokeWidth={1.8}
              />

            </div>

            <div className="text-left leading-none">

              <div className="font-serif text-lg tracking-wider text-[#F5F1E8]">
                DYNAMICS
              </div>

              <div className="mt-1 text-[8px] font-semibold tracking-[0.35em] text-[#E7AE4F]">
                FITNESS CLUB
              </div>

            </div>

          </button>

          {/* BACK TO HOME */}

          <button
            type="button"
            onClick={() => navigate("/")}
            className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-white/50 transition-colors duration-300 hover:text-[#E7AE4F]"
          >

            <ArrowLeft
              size={15}
              className="transition-transform duration-300 group-hover:-translate-x-1"
            />

            Back to website

          </button>

        </div>

      </div>

      {/* =========================================================
          MAIN
      ========================================================= */}

      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 pb-10 pt-28 sm:px-8">

        <div className="w-full max-w-[480px]">

          {/* =====================================================
              BRAND INTRO
          ===================================================== */}

          <div className="mb-8 text-center">

            {/* ICON */}

            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#E7AE4F]/25 bg-[#E7AE4F]/10 text-[#E7AE4F] shadow-[0_0_30px_rgba(231,174,79,0.12)]">

              <Sparkles size={22} />

            </div>

            {/* EYEBROW */}

            <div className="mb-4 flex items-center justify-center gap-3">

              <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#E7AE4F]" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.4em] text-[#E7AE4F]">
                Member Access
              </span>

              <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#E7AE4F]" />

            </div>

            <h1 className="font-serif text-4xl tracking-tight text-[#F5F1E8] sm:text-5xl">

              Welcome{" "}

              <span className="bg-gradient-to-r from-[#F2BD62] via-[#E7AE4F] to-[#C48827] bg-clip-text italic text-transparent">
                back.
              </span>

            </h1>

            <p className="mx-auto mt-4 max-w-sm text-sm font-light leading-6 text-white/45">
              Sign in to continue your Dynamics
              journey and stay connected with
              your training.
            </p>

          </div>

          {/* =====================================================
              LOGIN CARD
          ===================================================== */}

          <form
            onSubmit={handleSubmit}
            className="relative overflow-hidden rounded-2xl border border-white/[0.10] bg-[#111111]/90 p-6 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl sm:p-8"
          >

            {/* TOP GOLD LINE */}

            <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E7AE4F] to-transparent" />

            {/* SUBTLE GLOW */}

            <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-[#E7AE4F]/[0.05] blur-3xl" />

            {/* CARD HEADER */}

            <div className="relative">

              <div className="flex items-center justify-between">

                <div>

                  <h2 className="text-xl font-semibold tracking-tight text-white">
                    Sign in
                  </h2>

                  <p className="mt-1 text-xs text-white/35">
                    Enter your account credentials
                  </p>

                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/40">
                  <LockKeyhole size={17} />
                </div>

              </div>

            </div>

            {/* =================================================
                EMAIL
            ================================================= */}

            <div className="relative mt-7">

              <label className="mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.15em] text-white/55">
                Email address
              </label>

              <div className="group relative">

                <Mail
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25 transition-colors duration-200 group-focus-within:text-[#E7AE4F]"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setMessage("");
                  }}
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.035] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition-all duration-300 placeholder:text-white/20 hover:border-white/15 focus:border-[#E7AE4F]/60 focus:bg-white/[0.05] focus:ring-4 focus:ring-[#E7AE4F]/[0.06]"
                />

              </div>

            </div>

            {/* =================================================
                PASSWORD
            ================================================= */}

            <div className="relative mt-5">

              <label className="mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.15em] text-white/55">
                Password
              </label>

              <div className="group relative">

                <LockKeyhole
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25 transition-colors duration-200 group-focus-within:text-[#E7AE4F]"
                />

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setMessage("");
                  }}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.035] py-3.5 pl-11 pr-12 text-sm text-white outline-none transition-all duration-300 placeholder:text-white/20 hover:border-white/15 focus:border-[#E7AE4F]/60 focus:bg-white/[0.05] focus:ring-4 focus:ring-[#E7AE4F]/[0.06]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/30 transition-colors hover:bg-white/[0.05] hover:text-[#E7AE4F]"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >

                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}

                </button>

              </div>

            </div>

            {/* =================================================
                MESSAGE
            ================================================= */}

            {message && (
              <div
                className={`mt-5 rounded-xl border p-4 text-sm ${
                  messageType === "success"
                    ? "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300"
                    : "border-red-400/20 bg-red-400/[0.08] text-red-300"
                }`}
              >

                <div className="flex items-start gap-3">

                  <div
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      messageType === "success"
                        ? "bg-emerald-400/10"
                        : "bg-red-400/10"
                    }`}
                  >
                    {messageType === "success"
                      ? "✓"
                      : "!"}
                  </div>

                  <span>
                    {message}
                  </span>

                </div>

              </div>
            )}

            {/* =================================================
                SUBMIT
            ================================================= */}

            <button
              type="submit"
              disabled={loading}
              className="group relative mt-6 flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-[#E7AE4F] py-4 text-sm font-bold uppercase tracking-wider text-black transition-all duration-300 hover:bg-[#F2BD62] hover:shadow-[0_0_35px_rgba(231,174,79,0.25)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >

              {/* BUTTON SHINE */}

              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

              <span className="relative flex items-center gap-3">

                {loading
                  ? "Signing in..."
                  : "Sign in to Dynamics"}

                {!loading && (
                  <ArrowRight
                    size={17}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                )}

              </span>

            </button>

            {/* =================================================
                SECURITY
            ================================================= */}

            <div className="mt-5 flex items-center justify-center gap-2 text-[10px] uppercase tracking-wider text-white/25">

              <ShieldCheck
                size={13}
                className="text-[#E7AE4F]/60"
              />

              Secure member authentication

            </div>

            {/* =================================================
                REGISTER
            ================================================= */}

            <div className="mt-7 border-t border-white/[0.07] pt-6 text-center">

              <p className="text-sm text-white/35">

                Don't have an account?

                <Link
                  to="/register"
                  className="group ml-2 inline-flex items-center gap-1 font-semibold text-[#E7AE4F] transition-colors duration-200 hover:text-[#F2BD62]"
                >

                  Create account

                  <ArrowRight
                    size={13}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />

                </Link>

              </p>

            </div>

          </form>

          {/* =====================================================
              BOTTOM BRAND
          ===================================================== */}

          <div className="mt-7 flex items-center justify-center gap-2 text-[9px] font-semibold uppercase tracking-[0.35em] text-white/20">

            <Dumbbell
              size={13}
              className="text-[#E7AE4F]/40"
            />

            Train. Perform. Evolve.

          </div>

        </div>

      </div>

      {/* =========================================================
          DECORATIVE CORNERS
      ========================================================= */}

      <div className="pointer-events-none absolute bottom-8 left-8 hidden h-20 w-20 border-b border-l border-[#E7AE4F]/20 lg:block" />

      <div className="pointer-events-none absolute right-8 top-28 hidden h-20 w-20 border-r border-t border-[#E7AE4F]/20 lg:block" />

    </div>
  );
};

export default Login;
