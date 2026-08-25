import {
  CreditCard,
  CalendarCheck,
  Dumbbell,
  Crown,
  ArrowRight,
} from "lucide-react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

const MemberDashboard = () => {
  const { user, member } = useAuth();

  const location = useLocation();

  const successMessage =
    location.state?.successMessage;

  const firstName =
    user?.firstName || "Member";

  const lastName =
    user?.lastName || "";

  const email =
    user?.email || "";

  return (
    <div className="min-h-screen bg-[#080808] text-white">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <header className="border-b border-white/[0.08]">

        <div
          className="
            mx-auto
            flex
            max-w-7xl
            items-center
            justify-between
            px-6
            py-5
          "
        >

          {/* BRAND */}

          <Link
            to="/member-dashboard"
            className="group"
          >
            <h1
              className="
                text-xl
                font-bold
                transition
                group-hover:text-[#E7AE4F]
              "
            >
              Dynamics Gym
            </h1>

            <p className="text-xs text-white/40">
              Member Portal
            </p>
          </Link>

          {/* USER */}

          <div className="text-right">

            <p className="text-sm font-medium">
              {firstName} {lastName}
            </p>

            <p className="text-xs text-white/40">
              {email}
            </p>

          </div>

        </div>

      </header>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <main
        className="
          mx-auto
          max-w-7xl
          px-6
          py-10
        "
      >

        {/* WELCOME */}

        <div>

          <p className="text-sm text-[#E7AE4F]">
            Welcome back
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            {firstName}
          </h1>

          <p className="mt-3 max-w-xl text-white/40">
            Manage your membership, payments,
            attendance and training from your
            member portal.
          </p>

        </div>

        {/* ====================================================
            SUCCESS MESSAGE
        ==================================================== */}

        {successMessage && (
          <div
            className="
              mt-6
              rounded-2xl
              border
              border-emerald-500/30
              bg-emerald-500/10
              p-4
              text-sm
              text-emerald-200
            "
          >
            {successMessage}
          </div>
        )}

        {/* ====================================================
            MEMBER INFO
        ==================================================== */}

        {member?.memberNumber && (
          <div
            className="
              mt-8
              rounded-2xl
              border
              border-white/[0.08]
              bg-white/[0.03]
              px-5
              py-4
            "
          >
            <p className="text-xs uppercase tracking-wider text-white/30">
              Member Number
            </p>

            <p className="mt-1 font-semibold text-[#E7AE4F]">
              {member.memberNumber}
            </p>
          </div>
        )}

        {/* ====================================================
            NAVIGATION CARDS
        ==================================================== */}

        <div
          className="
            mt-10
            grid
            gap-5
            sm:grid-cols-2
            lg:grid-cols-4
          "
        >

          <DashboardCard
            title="My Membership"
            description="View your current membership, plan and expiry."
            href="/member-dashboard/membership"
            icon={Crown}
          />

          <DashboardCard
            title="Payments"
            description="View your payment history and transactions."
            href="/member-dashboard/payments"
            icon={CreditCard}
          />

          <DashboardCard
            title="Attendance"
            description="View your gym check-ins and attendance history."
            href="/member-dashboard/attendance"
            icon={CalendarCheck}
          />

          <DashboardCard
            title="Training"
            description="View your upcoming and previous training sessions."
            href="/member-dashboard/training"
            icon={Dumbbell}
          />

        </div>

      </main>

    </div>
  );
};

const DashboardCard = ({
  title,
  description,
  href,
  icon: Icon,
}) => {
  return (
    <Link
      to={href}
      className="
        group
        rounded-2xl
        border
        border-white/[0.08]
        bg-white/[0.03]
        p-6
        transition-all
        duration-300
        hover:-translate-y-1
        hover:border-[#E7AE4F]/40
        hover:bg-white/[0.05]
      "
    >

      {/* ICON */}

      <div
        className="
          flex
          h-11
          w-11
          items-center
          justify-center
          rounded-xl
          bg-[#E7AE4F]/10
          text-[#E7AE4F]
        "
      >
        <Icon size={20} />
      </div>

      {/* TITLE */}

      <h2 className="mt-5 text-lg font-semibold">
        {title}
      </h2>

      {/* DESCRIPTION */}

      <p
        className="
          mt-2
          text-sm
          leading-6
          text-white/40
        "
      >
        {description}
      </p>

      {/* LINK */}

      <div
        className="
          mt-5
          flex
          items-center
          gap-2
          text-sm
          font-medium
          text-[#E7AE4F]
        "
      >
        Open

        <ArrowRight
          size={15}
          className="
            transition-transform
            group-hover:translate-x-1
          "
        />
      </div>

    </Link>
  );
};

export default MemberDashboard;