import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";


// ============================================================
// PUBLIC PAGES
// ============================================================

import Home from "./pages/public/Home";
import Register from "./pages/public/Register";
import Membership from "./pages/public/Membership";
import Payment from "./pages/public/Payment";
import Checkout from "./pages/public/Checkout";
import Gallery from "./pages/public/Gallery";



// ============================================================
// MEMBER PAGES
// ============================================================

import MemberDashboard from "./pages/member/MemberDashboard";

// ============================================================
// AUTH
// ============================================================

import Login from "./pages/Login";

// ============================================================
// ADMIN / MANAGEMENT DASHBOARD PAGES
// ============================================================

import Dashboard from "./pages/Dashboard";

import Members from "./pages/Members";
import MemberProfile from "./pages/MemberProfile";

import Subscriptions from "./pages/Subscriptions";
import NewSubscription from "./pages/NewSubscription";
import SubscriptionDetails from "./pages/SubscriptionDetails";

import Payments from "./pages/Payments";
import PaymentDetails from "./pages/PaymentDetails";

import Attendance from "./pages/Attendance";

import Trainers from "./pages/Trainers";

import TrainingSessions from "./pages/TrainingSessions";

import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
// ============================================================
// ROUTE GUARDS
// ============================================================

import ProtectedRoute from "./routes/ProtectedRoutes";
import PublicRoute from "./routes/PublicRoutes";

// ============================================================
// LAYOUT
// ============================================================

import DashboardLayout from "./components/layout/DashboardLayout";

// ============================================================
// PLACEHOLDER
// ============================================================

function Placeholder({ title }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#1b1f28] p-8">
      <h1 className="text-2xl font-bold text-white">
        {title}
      </h1>

      <p className="mt-2 text-sm text-slate-500">
        This module is connected to the Dynamics Gym
        dashboard and will be implemented next.
      </p>
    </div>
  );
}

// ============================================================
// APP
// ============================================================

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ====================================================
            PUBLIC ROUTES
        ==================================================== */}

        <Route element={<PublicRoute />}>

          {/* HOME */}

          <Route
            path="/"
            element={<Home />}
          />
   <Route path="/gallery" element={<Gallery />} />
          {/* LOGIN */}

          <Route
            path="/login"
            element={<Login />}
          />

          {/* REGISTER */}

          <Route
            path="/register"
            element={<Register />}
          />

          {/* MEMBERSHIP */}

          <Route
            path="/membership"
            element={<Membership />}
          />

          {/* CHECKOUT */}

          <Route
            path="/checkout"
            element={<Checkout />}
          />

          {/* PAYMENT */}

          <Route
            path="/payment"
            element={<Payment />}
          />

        </Route>


        {/* ====================================================
            ADMIN / MANAGEMENT DASHBOARD
        ==================================================== */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={[
                "admin",
                "manager",
                "receptionist",
              ]}
            />
          }
        >

          <Route
            path="/dashboard"
            element={<DashboardLayout />}
          >

            {/* ==================================================
                DASHBOARD HOME
            ================================================== */}

            <Route
              index
              element={<Dashboard />}
            />


            {/* ==================================================
                MEMBERS
            ================================================== */}

            <Route
              path="members"
              element={<Members />}
            />

            <Route
              path="members/:id"
              element={<MemberProfile />}
            />


            {/* ==================================================
                SUBSCRIPTIONS
            ================================================== */}

            <Route
              path="subscriptions"
              element={<Subscriptions />}
            />

            <Route
              path="subscriptions/new"
              element={<NewSubscription />}
            />

            <Route
              path="subscriptions/:id"
              element={<SubscriptionDetails />}
            />


            {/* ==================================================
                PAYMENTS
            ================================================== */}

            <Route
              path="payments"
              element={<Payments />}
            />

            <Route
              path="payments/:id"
              element={<PaymentDetails />}
            />


            {/* ==================================================
                ATTENDANCE
            ================================================== */}

            <Route
              path="attendance"
              element={<Attendance />}
            />


            {/* ==================================================
                TRAINERS
            ================================================== */}

            <Route
              path="trainers"
              element={<Trainers />}
            />


            {/* ==================================================
                TRAINING SESSIONS
            ================================================== */}

            <Route
              path="training-sessions"
              element={<TrainingSessions />}
            />


            {/* ==================================================
                REPORTS
            ================================================== */}

            <Route
              path="reports"
              element={<Reports />}
            />


            {/* ==================================================
                SETTINGS
            ================================================== */}

                      <Route
              path="settings"
              element={<Settings />}
            />

          </Route>

        </Route>


        {/* ====================================================
            MEMBER AREA
        ==================================================== */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["member"]}
            />
          }
        >

          <Route
            path="/member-dashboard"
            element={<MemberDashboard />}
          />

        </Route>


        {/* ====================================================
            FALLBACK
        ==================================================== */}

        <Route
          path="*"
          element={
            <Navigate
              to="/"
              replace
            />
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;