
import { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  CreditCard,
  Dumbbell,
  DoorOpen,
  DoorClosed,
  TrendingUp,
  CalendarDays,
  RefreshCw,
  Activity,
  Banknote,
  Clock,
  ArrowUpRight,
  UserPlus,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  CalendarCheck,
  Wallet,
} from "lucide-react";

import { getDashboard } from "../api/dashboardApi";

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================================
  // LOAD DASHBOARD
  // ============================================================

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDashboard();

      console.log("DASHBOARD RESPONSE:", response);

      if (response?.success) {
        setDashboard(response.data);
      } else {
        setError(
          response?.message ||
            "Failed to load dashboard."
        );
      }
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // ============================================================
  // DATA
  // ============================================================

  const overview = dashboard?.overview || {};

  const recentPayments =
    dashboard?.recentPayments || [];

  const recentCheckIns =
    dashboard?.recentCheckIns || [];

  const todayTrainingSessions =
    dashboard?.todayTrainingSessions || [];

  const recentMembers =
    dashboard?.recentMembers || [];

  const expiringMemberships =
    dashboard?.expiringMemberships || [];

  const recentActivity =
    dashboard?.recentActivity || [];

  // ============================================================
  // DERIVED DATA
  // ============================================================

  const paymentTotal = recentPayments.reduce(
    (total, payment) =>
      total + (Number(payment?.amount) || 0),
    0
  );

  const trainingCompleted =
    todayTrainingSessions.filter(
      (session) =>
        String(session?.status || "").toLowerCase() ===
        "completed"
    ).length;

  const trainingScheduled =
    todayTrainingSessions.filter((session) => {
      const status = String(
        session?.status || ""
      ).toLowerCase();

      return (
        status === "scheduled" ||
        status === "confirmed"
      );
    }).length;

  // ============================================================
  // STAT CARDS
  // ============================================================

  const cards = [
    {
      title: "Total Members",
      value: overview.totalMembers ?? 0,
      icon: Users,
      description: `${
        overview.activeMembers ?? 0
      } active members`,
      iconClass: "text-cyan-400",
      iconBg: "bg-cyan-400/10",
    },

    {
      title: "Active Members",
      value: overview.activeMembers ?? 0,
      icon: UserCheck,
      description: `${
        overview.newMembersThisMonth ?? 0
      } new this month`,
      iconClass: "text-emerald-400",
      iconBg: "bg-emerald-400/10",
    },

    {
      title: "Revenue",
      value: `${Number(
        overview.revenueThisMonth ?? 0
      ).toLocaleString()} ETB`,
      icon: Banknote,
      description: "Revenue this month",
      iconClass: "text-orange-400",
      iconBg: "bg-orange-400/10",
    },

    {
      title: "Subscriptions",
      value:
        overview.activeSubscriptions ?? 0,
      icon: CreditCard,
      description: `${
        overview.expiringSoon ?? 0
      } expiring soon`,
      iconClass: "text-violet-400",
      iconBg: "bg-violet-400/10",
    },

    {
      title: "Today's Check-ins",
      value: overview.todayCheckIns ?? 0,
      icon: DoorOpen,
      description: `${
        overview.todayCheckedOut ?? 0
      } checked out`,
      iconClass: "text-blue-400",
      iconBg: "bg-blue-400/10",
    },

    {
      title: "Currently Inside",
      value: overview.currentlyInside ?? 0,
      icon: Activity,
      description: "Members inside gym",
      iconClass: "text-amber-400",
      iconBg: "bg-amber-400/10",
    },

    {
      title: "Trainers",
      value: overview.totalTrainers ?? 0,
      icon: Dumbbell,
      description: `${
        overview.availableTrainers ?? 0
      } available`,
      iconClass: "text-pink-400",
      iconBg: "bg-pink-400/10",
    },

    {
      title: "New Members",
      value:
        overview.newMembersThisMonth ?? 0,
      icon: TrendingUp,
      description: "Joined this month",
      iconClass: "text-green-400",
      iconBg: "bg-green-400/10",
    },
  ];

  // ============================================================
  // QUICK ACTIONS
  // ============================================================

  const quickActions = [
    {
      title: "Add Member",
      description: "Register a new gym member",
      icon: UserPlus,
      className:
        "text-cyan-400 bg-cyan-400/10",
      href: "/dashboard/members",
    },

    {
      title: "New Payment",
      description: "Record a membership payment",
      icon: Wallet,
      className:
        "text-emerald-400 bg-emerald-400/10",
      href: "/dashboard/payments",
    },

    {
      title: "Check Attendance",
      description: "Manage today's attendance",
      icon: CalendarCheck,
      className:
        "text-orange-400 bg-orange-400/10",
      href: "/dashboard/attendance",
    },

    {
      title: "Training",
      description: "Manage training sessions",
      icon: Dumbbell,
      className:
        "text-violet-400 bg-violet-400/10",
      href: "/dashboard/training",
    },
  ];

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-slate-700 border-t-cyan-400 rounded-full animate-spin" />

          <p className="text-slate-400">
            Loading Dynamics Gym...
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border border-red-500/20 rounded-2xl p-8 text-center">

          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
            <Activity className="text-red-400" />
          </div>

          <h2 className="text-xl font-semibold mb-2">
            Dashboard unavailable
          </h2>

          <p className="text-slate-400 mb-6">
            {error}
          </p>

          <button
            onClick={loadDashboard}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold transition"
          >
            <RefreshCw size={18} />
            Try Again
          </button>

        </div>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-6 lg:p-8">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

        <div>

          <div className="flex items-center gap-3 mb-2">

            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center">
              <Dumbbell
                size={20}
                className="text-cyan-400"
              />
            </div>

            <span className="text-sm font-medium text-cyan-400">
              DYNAMICS GYM
            </span>

          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Dashboard
          </h1>

          <p className="text-slate-400 mt-1">
            Here's what's happening at your gym today.
          </p>

        </div>

        <button
          onClick={loadDashboard}
          className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-400/30 hover:bg-slate-800 transition text-sm"
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>

      {/* ======================================================
          STAT CARDS
      ====================================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="group bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-cyan-400/20 transition"
            >

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-sm text-slate-400">
                    {card.title}
                  </p>

                  <h2 className="text-2xl font-bold mt-2">
                    {card.value}
                  </h2>

                  <p className="text-xs text-slate-500 mt-2">
                    {card.description}
                  </p>

                </div>

                <div
                  className={`w-11 h-11 rounded-xl ${card.iconBg} flex items-center justify-center group-hover:scale-105 transition`}
                >
                  <Icon
                    size={21}
                    className={card.iconClass}
                  />
                </div>

              </div>

            </div>
          );
        })}

      </div>

      {/* ======================================================
          QUICK ACTIONS
      ====================================================== */}

      <div className="mb-8">

        <div className="mb-4">

          <h2 className="text-lg font-semibold">
            Quick Actions
          </h2>

          <p className="text-sm text-slate-500">
            Common gym management tasks
          </p>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <a
                href={action.href}
                key={action.title}
                className="group bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-cyan-400/20 hover:bg-slate-900/80 transition"
              >

                <div className="flex items-center justify-between">

                  <div
                    className={`w-11 h-11 rounded-xl ${action.className} flex items-center justify-center`}
                  >
                    <Icon size={20} />
                  </div>

                  <ChevronRight
                    size={18}
                    className="text-slate-700 group-hover:text-cyan-400 group-hover:translate-x-1 transition"
                  />

                </div>

                <h3 className="font-semibold mt-4">
                  {action.title}
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  {action.description}
                </p>

              </a>
            );
          })}

        </div>

      </div>

      {/* ======================================================
          FINANCIAL + ATTENDANCE SUMMARY
      ====================================================== */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

        {/* REVENUE */}

        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">

          <div className="flex items-start justify-between mb-6">

            <div>

              <div className="flex items-center gap-2">

                <Banknote
                  size={19}
                  className="text-emerald-400"
                />

                <h2 className="font-semibold text-lg">
                  Revenue Overview
                </h2>

              </div>

              <p className="text-sm text-slate-500 mt-1">
                Current month payment activity
              </p>

            </div>

            <div className="flex items-center gap-2 text-emerald-400">

              <TrendingUp size={18} />

              <span className="text-sm font-semibold">
                {Number(
                  overview.revenueThisMonth ?? 0
                ).toLocaleString()}{" "}
                ETB
              </span>

            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div className="rounded-xl bg-slate-950 border border-slate-800 p-5">

              <p className="text-xs text-slate-500 uppercase tracking-wide">
                Monthly Revenue
              </p>

              <p className="text-2xl font-bold mt-2">
                {Number(
                  overview.revenueThisMonth ?? 0
                ).toLocaleString()}{" "}
                ETB
              </p>

              <div className="flex items-center gap-1 mt-2 text-xs text-emerald-400">

                <ArrowUpRight size={14} />

                Current month

              </div>

            </div>

            <div className="rounded-xl bg-slate-950 border border-slate-800 p-5">

              <p className="text-xs text-slate-500 uppercase tracking-wide">
                Recent Payments
              </p>

              <p className="text-2xl font-bold mt-2">
                {recentPayments.length}
              </p>

              <p className="text-xs text-slate-500 mt-2">
                {paymentTotal.toLocaleString()} total displayed
              </p>

            </div>

          </div>

        </div>

        {/* GYM STATUS */}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

          <div className="flex items-center justify-between mb-6">

            <div>

              <h2 className="font-semibold text-lg">
                Gym Status
              </h2>

              <p className="text-sm text-slate-500">
                Live operational overview
              </p>

            </div>

            <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center">

              <Activity
                size={19}
                className="text-emerald-400"
              />

            </div>

          </div>

          <div className="space-y-4">

            <StatusRow
              label="Members inside"
              value={overview.currentlyInside ?? 0}
              icon={Users}
            />

            <StatusRow
              label="Today's check-ins"
              value={overview.todayCheckIns ?? 0}
              icon={DoorOpen}
            />

            <StatusRow
              label="Checked out"
              value={overview.todayCheckedOut ?? 0}
              icon={DoorClosed}
            />

            <StatusRow
              label="Available trainers"
              value={overview.availableTrainers ?? 0}
              icon={Dumbbell}
            />

          </div>

        </div>

      </div>

      {/* ======================================================
          RECENT PAYMENTS + ATTENDANCE
      ====================================================== */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* RECENT PAYMENTS */}

        <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">

          <div className="p-5 border-b border-slate-800 flex items-center justify-between">

            <div>

              <h2 className="font-semibold text-lg">
                Recent Payments
              </h2>

              <p className="text-sm text-slate-500">
                Latest membership payments
              </p>

            </div>

            <CreditCard
              size={20}
              className="text-cyan-400"
            />

          </div>

          <div className="divide-y divide-slate-800">

            {recentPayments.length === 0 ? (

              <div className="p-8 text-center text-slate-500">
                No recent payments.
              </div>

            ) : (

              recentPayments.map((payment) => (

                <div
                  key={payment._id}
                  className="p-5 flex items-center justify-between gap-4 hover:bg-slate-800/40 transition"
                >

                  <div className="flex items-center gap-3 min-w-0">

                    <div className="w-10 h-10 shrink-0 rounded-full bg-emerald-400/10 flex items-center justify-center">

                      <Banknote
                        size={18}
                        className="text-emerald-400"
                      />

                    </div>

                    <div className="min-w-0">

                      <p className="font-medium truncate">

                        {payment.member?.user?.firstName ||
                          "Unknown"}{" "}

                        {payment.member?.user?.lastName ||
                          "Member"}

                      </p>

                      <p className="text-xs text-slate-500 capitalize">

                        {payment.method?.replace(
                          /_/g,
                          " "
                        ) || "Payment"}

                      </p>

                    </div>

                  </div>

                  <div className="text-right shrink-0">

                    <p className="font-semibold text-emerald-400">

                      {Number(
                        payment.amount ?? 0
                      ).toLocaleString()}{" "}

                      {payment.currency || "ETB"}

                    </p>

                    <p className="text-xs text-slate-500 capitalize">
                      {payment.status || "unknown"}
                    </p>

                  </div>

                </div>

              ))

            )}

          </div>

        </div>

        {/* ATTENDANCE */}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">

          <div className="p-5 border-b border-slate-800">

            <div className="flex items-center justify-between">

              <div>

                <h2 className="font-semibold text-lg">
                  Recent Check-ins
                </h2>

                <p className="text-sm text-slate-500">
                  Today's attendance
                </p>

              </div>

              <DoorOpen
                size={20}
                className="text-cyan-400"
              />

            </div>

          </div>

          <div className="divide-y divide-slate-800">

            {recentCheckIns.length === 0 ? (

              <div className="p-8 text-center text-slate-500">
                No check-ins yet.
              </div>

            ) : (

              recentCheckIns.map((attendance) => (

                <div
                  key={attendance._id}
                  className="p-4 hover:bg-slate-800/40 transition"
                >

                  <div className="flex items-center gap-3">

                    <div className="w-9 h-9 shrink-0 rounded-full bg-cyan-400/10 flex items-center justify-center">

                      <Users
                        size={16}
                        className="text-cyan-400"
                      />

                    </div>

                    <div className="min-w-0">

                      <p className="font-medium truncate">

                        {attendance.member?.user?.firstName ||
                          "Unknown"}{" "}

                        {attendance.member?.user?.lastName ||
                          "Member"}

                      </p>

                      <p className="text-xs text-slate-500 capitalize">

                        {attendance.status?.replace(
                          /_/g,
                          " "
                        ) || "checked in"}

                      </p>

                    </div>

                  </div>

                </div>

              ))

            )}

          </div>

        </div>

      </div>

      {/* ======================================================
          TODAY'S TRAINING
      ====================================================== */}

      <div className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">

        <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <div>

            <div className="flex items-center gap-2">

              <CalendarDays
                size={19}
                className="text-cyan-400"
              />

              <h2 className="font-semibold text-lg">
                Today's Training Sessions
              </h2>

            </div>

            <p className="text-sm text-slate-500 mt-1">
              Scheduled personal training
            </p>

          </div>

          <div className="flex items-center gap-4">

            <div className="text-right">

              <p className="text-lg font-bold">
                {todayTrainingSessions.length}
              </p>

              <p className="text-xs text-slate-500">
                Total
              </p>

            </div>

            <div className="text-right">

              <p className="text-lg font-bold text-cyan-400">
                {trainingScheduled}
              </p>

              <p className="text-xs text-slate-500">
                Scheduled
              </p>

            </div>

            <div className="text-right">

              <p className="text-lg font-bold text-emerald-400">
                {trainingCompleted}
              </p>

              <p className="text-xs text-slate-500">
                Completed
              </p>

            </div>

          </div>

        </div>

        {todayTrainingSessions.length === 0 ? (

          <div className="p-10 text-center">

            <CalendarDays
              size={32}
              className="mx-auto text-slate-700 mb-3"
            />

            <p className="text-slate-500">
              No training sessions scheduled
              for today.
            </p>

          </div>

        ) : (

          <div className="divide-y divide-slate-800">

            {todayTrainingSessions.map(
              (session) => (

                <div
                  key={session._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-slate-800/30 transition"
                >

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl bg-violet-400/10 flex items-center justify-center">

                      <Dumbbell
                        size={18}
                        className="text-violet-400"
                      />

                    </div>

                    <div>

                      <h3 className="font-medium">
                        {session.title ||
                          session.sessionType ||
                          "Training Session"}
                      </h3>

                      <p className="text-sm text-slate-500 mt-1">

                        {session.member?.user?.firstName ||
                          "Unknown"}{" "}

                        {session.member?.user?.lastName ||
                          "Member"}

                      </p>

                    </div>

                  </div>

                  <div className="flex items-center gap-4">

                    <div className="flex items-center gap-2 text-sm text-slate-400">

                      <Clock size={16} />

                      {session.startTime || "--"}{" "}
                      -{" "}
                      {session.endTime || "--"}

                    </div>

                    <SessionStatus
                      status={session.status}
                    />

                  </div>

                </div>

              )
            )}

          </div>

        )}

      </div>

      {/* ======================================================
          MEMBERSHIP ALERTS
      ====================================================== */}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

          <div className="flex items-start gap-4">

            <div className="w-11 h-11 rounded-xl bg-amber-400/10 flex items-center justify-center shrink-0">

              <AlertTriangle
                size={20}
                className="text-amber-400"
              />

            </div>

            <div className="flex-1">

              <h2 className="font-semibold">
                Expiring Memberships
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Memberships that need attention soon.
              </p>

              <div className="mt-5 flex items-end gap-2">

                <span className="text-3xl font-bold">
                  {overview.expiringSoon ?? 0}
                </span>

                <span className="text-sm text-slate-500 mb-1">
                  memberships
                </span>

              </div>

            </div>

          </div>

        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

          <div className="flex items-start gap-4">

            <div className="w-11 h-11 rounded-xl bg-emerald-400/10 flex items-center justify-center shrink-0">

              <CheckCircle2
                size={20}
                className="text-emerald-400"
              />

            </div>

            <div className="flex-1">

              <h2 className="font-semibold">
                Gym Activity
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Current attendance activity.
              </p>

              <div className="mt-5 flex items-end gap-2">

                <span className="text-3xl font-bold">
                  {overview.currentlyInside ?? 0}
                </span>

                <span className="text-sm text-slate-500 mb-1">
                  members inside
                </span>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ======================================================
          RECENT MEMBERS
      ====================================================== */}

      {recentMembers.length > 0 && (

        <div className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">

          <div className="p-5 border-b border-slate-800">

            <h2 className="font-semibold text-lg">
              Recently Joined Members
            </h2>

            <p className="text-sm text-slate-500">
              Latest members registered at Dynamics Gym
            </p>

          </div>

          <div className="divide-y divide-slate-800">

            {recentMembers.map((member) => (

              <div
                key={member._id}
                className="p-5 flex items-center justify-between gap-4 hover:bg-slate-800/30 transition"
              >

                <div className="flex items-center gap-3">

                  <div className="w-10 h-10 rounded-full bg-cyan-400/10 flex items-center justify-center">

                    <UserPlus
                      size={17}
                      className="text-cyan-400"
                    />

                  </div>

                  <div>

                    <p className="font-medium">

                      {member.user?.firstName ||
                        member.firstName ||
                        "Unknown"}{" "}

                      {member.user?.lastName ||
                        member.lastName ||
                        "Member"}

                    </p>

                    <p className="text-xs text-slate-500">

                      {member.user?.email ||
                        member.email ||
                        "No email"}

                    </p>

                  </div>

                </div>

                <span className="text-xs text-slate-500">
                  New member
                </span>

              </div>

            ))}

          </div>

        </div>

      )}

      {/* ======================================================
          RECENT ACTIVITY
      ====================================================== */}

      {recentActivity.length > 0 && (

        <div className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">

          <div className="p-5 border-b border-slate-800">

            <div className="flex items-center gap-2">

              <Activity
                size={19}
                className="text-cyan-400"
              />

              <h2 className="font-semibold text-lg">
                Recent Activity
              </h2>

            </div>

            <p className="text-sm text-slate-500 mt-1">
              Latest activity across the gym
            </p>

          </div>

          <div className="divide-y divide-slate-800">

            {recentActivity.map(
              (activity, index) => (

                <div
                  key={
                    activity._id ||
                    activity.id ||
                    index
                  }
                  className="p-5 flex items-center gap-4"
                >

                  <div className="w-9 h-9 rounded-full bg-cyan-400/10 flex items-center justify-center">

                    <Activity
                      size={16}
                      className="text-cyan-400"
                    />

                  </div>

                  <div className="flex-1">

                    <p className="text-sm font-medium">
                      {activity.message ||
                        activity.description ||
                        "Gym activity"}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">

                      {activity.createdAt
                        ? new Date(
                            activity.createdAt
                          ).toLocaleString()
                        : "Recently"}

                    </p>

                  </div>

                </div>

              )
            )}

          </div>

        </div>

      )}

    </div>
  );
};

// ============================================================
// STATUS ROW
// ============================================================

const StatusRow = ({
  label,
  value,
  icon: Icon,
}) => {
  return (
    <div className="flex items-center justify-between">

      <div className="flex items-center gap-3">

        <div className="w-9 h-9 rounded-lg bg-slate-950 flex items-center justify-center">

          <Icon
            size={16}
            className="text-cyan-400"
          />

        </div>

        <span className="text-sm text-slate-400">
          {label}
        </span>

      </div>

      <span className="font-bold">
        {value}
      </span>

    </div>
  );
};

// ============================================================
// SESSION STATUS
// ============================================================

const SessionStatus = ({
  status,
}) => {
  const normalized =
    String(status || "")
      .toLowerCase();

  if (
    normalized === "completed"
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-400/10 text-emerald-400 text-xs font-medium">
        <CheckCircle2 size={13} />
        Completed
      </span>
    );
  }

  if (
    normalized === "cancelled" ||
    normalized === "canceled"
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-400/10 text-red-400 text-xs font-medium">
        <Activity size={13} />
        Cancelled
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-400/10 text-blue-400 text-xs font-medium">
      <Clock size={13} />
      Scheduled
    </span>
  );
};

export default Dashboard;
