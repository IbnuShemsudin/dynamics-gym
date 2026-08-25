import { useAuth } from "../../context/AuthContext";
import { Link, useLocation } from "react-router-dom";

const MemberDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const successMessage = location.state?.successMessage;

  return (
    <div className="min-h-screen bg-[#080808] text-white">

      <header className="border-b border-white/[0.08]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <div>
            <h1 className="text-xl font-bold">
              Dynamics Gym
            </h1>

            <p className="text-xs text-white/40">
              Member Portal
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm font-medium">
              {user?.firstName} {user?.lastName}
            </p>

            <p className="text-xs text-white/40">
              {user?.email}
            </p>
          </div>

        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">

        <div>
          <p className="text-sm text-[#E7AE4F]">
            Welcome back
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            {user?.firstName}
          </h1>

          <p className="mt-3 text-white/40">
            Manage your membership, payments,
            attendance and training.
          </p>
        </div>

        {successMessage && (
          <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            {successMessage}
          </div>
        )}

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">

          <DashboardCard
            title="My Membership"
            description="View your current membership."
            href="/member-dashboard/membership"
          />

          <DashboardCard
            title="Payments"
            description="View your payment history."
            href="/member-dashboard/payments"
          />

          <DashboardCard
            title="Attendance"
            description="View your gym attendance."
            href="/member-dashboard/attendance"
          />

          <DashboardCard
            title="Training"
            description="View your training sessions."
            href="/member-dashboard/training"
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
}) => {
  return (
    <Link
      to={href}
      className="group rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 transition hover:border-[#E7AE4F]/40 hover:bg-white/[0.05]"
    >
      <h2 className="text-lg font-semibold">
        {title}
      </h2>

      <p className="mt-2 text-sm leading-6 text-white/40">
        {description}
      </p>

      <div className="mt-5 text-sm font-medium text-[#E7AE4F]">
        Open →
      </div>
    </Link>
  );
};

export default MemberDashboard;
