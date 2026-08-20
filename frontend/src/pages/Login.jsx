import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../api/authApi";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setMessageType("");

    try {
      const cleanEmail = email.trim().toLowerCase();

      console.log("========== LOGIN START ==========");
      console.log("Email:", cleanEmail);

      const response = await login(cleanEmail, password);

      console.log("LOGIN RESPONSE:", response);

      if (!response?.success) {
        throw new Error(
          response?.message || "Invalid email or password."
        );
      }

      const authData = response?.data || {};

      const accessToken =
        authData.accessToken ||
        response.accessToken ||
        response.token;

      const refreshToken =
        authData.refreshToken ||
        response.refreshToken;

      const user =
        authData.user ||
        response.user ||
        null;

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

      const role = user?.role?.toLowerCase();

      console.log("=================================");
      console.log("LOGGED IN USER:", user);
      console.log("USER ROLE:", role);
      console.log("USER ID:", user?._id || user?.id);
      console.log("=================================");

      /*
      |--------------------------------------------------------------------------
      | TRAINER
      |--------------------------------------------------------------------------
      */

      if (role === "trainer") {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");

        setMessage(
          "Trainer accounts cannot access the management system. Please use the trainer portal."
        );

        setMessageType("error");
        return;
      }

      /*
      |--------------------------------------------------------------------------
      | SAVE AUTHENTICATION
      |--------------------------------------------------------------------------
      */

      localStorage.setItem(
        "accessToken",
        accessToken
      );

      if (refreshToken) {
        localStorage.setItem(
          "refreshToken",
          refreshToken
        );
      }

      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );

      console.log("AUTHENTICATION SAVED");
      console.log(
        "accessToken:",
        localStorage.getItem("accessToken")
          ? "YES"
          : "NO"
      );

      console.log(
        "user:",
        localStorage.getItem("user")
          ? "YES"
          : "NO"
      );

      /*
      |--------------------------------------------------------------------------
      | SUCCESS MESSAGE
      |--------------------------------------------------------------------------
      */

      setMessage(
        `Welcome back, ${user.firstName || "Member"}!`
      );

      setMessageType("success");

      /*
      |--------------------------------------------------------------------------
      | ROLE-BASED REDIRECTION
      |--------------------------------------------------------------------------
      */

      setTimeout(() => {
        switch (role) {
          /*
          |----------------------------------------------------
          | ADMIN
          |----------------------------------------------------
          */

          case "admin":
            navigate("/dashboard", {
              replace: true,
            });
            break;

          /*
          |----------------------------------------------------
          | MANAGER
          |----------------------------------------------------
          */

          case "manager":
            navigate("/dashboard", {
              replace: true,
            });
            break;

          /*
          |----------------------------------------------------
          | RECEPTIONIST
          |----------------------------------------------------
          */

          case "receptionist":
            navigate("/dashboard", {
              replace: true,
            });
            break;

          /*
          |----------------------------------------------------
          | MEMBER
          |----------------------------------------------------
          */

          case "member":
            navigate("/member-dashboard", {
              replace: true,
            });
            break;

          /*
          |----------------------------------------------------
          | UNKNOWN ROLE
          |----------------------------------------------------
          */

          default:
            console.warn(
              "Unknown user role:",
              role
            );

            setMessage(
              "Your account role is not configured. Please contact the administrator."
            );

            setMessageType("error");
            break;
        }
      }, 500);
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
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
      <div className="w-full max-w-md">

        {/* Logo */}

        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-xl font-black text-slate-950">
            DG
          </div>

          <h1 className="mt-5 text-3xl font-bold text-white">
            Dynamics Gym
          </h1>

          <p className="mt-2 text-slate-400">
            Management System
          </p>
        </div>

        {/* Login Card */}

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white p-8 shadow-2xl"
        >
          <h2 className="text-2xl font-bold text-slate-900">
            Sign in
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Enter your Dynamics Gym account credentials.
          </p>

          {/* Email */}

          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email
            </label>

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
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          {/* Password */}

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setMessage("");
              }}
              placeholder="Enter password"
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          {/* Message */}

          {message && (
            <div
              className={`mt-5 rounded-xl p-4 text-sm ${
                messageType === "success"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {message}
            </div>
          )}

          {/* Submit */}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-xl bg-slate-950 py-3.5 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Signing in..."
              : "Sign in"}
          </button>

          {/* Register */}

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-500">
              Don't have an account?

              <Link
                to="/register"
                className="ml-2 font-semibold text-slate-900 hover:underline"
              >
                Create account
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;