import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  DoorOpen,
  Dumbbell,
  RefreshCw,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { getDashboard } from "../api/dashboardApi";
import { useAuth } from "../context/AuthContext";

const formatCurrency = (value) =>
  `${Number(value || 0).toLocaleString()} ETB`;

const formatCompact = (value) => {
  const num = Number(value || 0);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(num >= 10_000 ? 0 : 1)}k`;
  return String(num);
};

const formatRelativeTime = (dateValue) => {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "—";

  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const getDaysUntil = (dateValue) => {
  if (!dateValue) return null;
  const diff = new Date(dateValue).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

const getInitials = (firstName = "", lastName = "") =>
  `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase() || "?";

const getGrowth = (current = 0, previous = 0) => {
  const cur = Number(current || 0);
  const prev = Number(previous || 0);

  if (prev === 0 && cur === 0) return { label: "0%", tone: "neutral" };
  if (prev === 0) return { label: `+${cur} new`, tone: "up" };

  const pct = Math.round(((cur - prev) / prev) * 100);
  if (pct > 0) return { label: `+${pct}%`, tone: "up" };
  if (pct < 0) return { label: `${pct}%`, tone: "down" };
  return { label: "0%", tone: "neutral" };
};

const formatMethod = (method) =>
  String(method || "payment")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const RevenueTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const entry = payload[0]?.payload;

  return (
    <div className="rounded-xl border border-white/10 bg-[#14171d] px-3.5 py-2.5 shadow-xl">
      <p className="text-[11px] font-medium text-zinc-400">{label}</p>
      <p className="mt-1 text-sm font-bold text-white">
        {formatCurrency(entry?.revenue)}
      </p>
      <p className="mt-0.5 text-[11px] text-zinc-500">
        {entry?.count || 0} completed payment{entry?.count === 1 ? "" : "s"}
      </p>
    </div>
  );
};

const AttendanceTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const value = payload[0]?.value ?? 0;

  return (
    <div className="rounded-xl border border-white/10 bg-[#14171d] px-3.5 py-2.5 shadow-xl">
      <p className="text-[11px] font-medium text-zinc-400">{label}</p>
      <p className="mt-1 text-sm font-bold text-white">
        {value} check-in{value === 1 ? "" : "s"}
      </p>
    </div>
  );
};

const DashboardSkeleton = () => (
  <div className="space-y-6 p-4 sm:p-6 lg:p-8 animate-pulse">
    <div className="flex items-center justify-between">
      <div className="space-y-2.5">
        <div className="h-4 w-32 rounded bg-white/[0.06]" />
        <div className="h-8 w-64 rounded-lg bg-white/[0.06]" />
      </div>
      <div className="h-10 w-28 rounded-xl bg-white/[0.06]" />
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-36 rounded-2xl border border-white/[0.06] bg-[#1d2027]"
        />
      ))}
    </div>

    <div className="h-12 rounded-2xl border border-white/[0.06] bg-[#1d2027]" />

    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div className="h-80 rounded-2xl border border-white/[0.06] bg-[#1d2027] xl:col-span-2" />
      <div className="h-80 rounded-2xl border border-white/[0.06] bg-[#1d2027]" />
    </div>

    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-72 rounded-2xl border border-white/[0.06] bg-[#1d2027]"
        />
      ))}
    </div>
  </div>
);

const GrowthBadge = ({ growth }) => {
  if (growth.tone === "up") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
        <ArrowUpRight size={12} />
        {growth.label}
      </span>
    );
  }

  if (growth.tone === "down") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] font-semibold text-rose-400">
        <ArrowDownRight size={12} />
        {growth.label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] font-semibold text-zinc-400">
      {growth.label}
    </span>
  );
};

const SessionBadge = ({ status }) => {
  const normalized = String(status || "").toLowerCase();

  if (normalized === "completed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
        <CheckCircle2 size={12} />
        Completed
      </span>
    );
  }

  if (normalized === "cancelled" || normalized === "canceled") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-400">
        Cancelled
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-1 text-[11px] font-medium text-blue-400">
      <Clock size={12} />
      Scheduled
    </span>
  );
};

const EmptyState = ({ icon: Icon, title, subtitle }) => (
  <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.03] text-zinc-500">
      <Icon size={20} />
    </div>
    <p className="text-sm font-medium text-zinc-300">{title}</p>
    {subtitle && (
      <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>
    )}
  </div>
);

const SectionHeader = ({ title, subtitle, actionTo, actionLabel }) => (
  <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
    <div>
      <h2 className="text-sm font-semibold text-white">{title}</h2>
      {subtitle && (
        <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>
      )}
    </div>
    {actionTo && (
      <Link
        to={actionTo}
        className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#ff6500] transition hover:text-[#ff8133]"
      >
        {actionLabel || "View all"}
        <ArrowRight size={13} />
      </Link>
    )}
  </div>
);

const QUICK_ACTIONS = [
  { label: "Members", to: "/dashboard/members", icon: UserPlus },
  { label: "New Subscription", to: "/dashboard/subscriptions/new", icon: CreditCard },
  { label: "Payments", to: "/dashboard/payments", icon: Wallet },
  { label: "Attendance", to: "/dashboard/attendance", icon: CalendarCheck },
  { label: "Trainers", to: "/dashboard/trainers", icon: Dumbbell },
  { label: "Training Sessions", to: "/dashboard/training-sessions", icon: CalendarDays },
];

const Dashboard = () => {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");

      const response = await getDashboard();

      if (response?.success) {
        setDashboard(response.data);
      } else {
        setError(response?.message || "Failed to load dashboard.");
      }
    } catch (err) {
      setError(
        err?.response?.data?.message || "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadInitial = async () => {
      try {
        const response = await getDashboard();
        if (cancelled) return;

        if (response?.success) {
          setDashboard(response.data);
          setError("");
        } else {
          setError(response?.message || "Failed to load dashboard.");
        }
      } catch (err) {
        if (cancelled) return;
        setError(
          err?.response?.data?.message || "Unable to load dashboard."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadInitial();

    return () => {
      cancelled = true;
    };
  }, []);

  const overview = dashboard?.overview || {};
  const revenueTrend = useMemo(
    () => dashboard?.revenueTrend || [],
    [dashboard?.revenueTrend]
  );
  const attendanceTrend = useMemo(
    () => dashboard?.attendanceTrend || [],
    [dashboard?.attendanceTrend]
  );
  const recentPayments = dashboard?.recentPayments || [];
  const recentCheckIns = dashboard?.recentCheckIns || [];
  const todayTrainingSessions = dashboard?.todayTrainingSessions || [];
  const recentMembers = dashboard?.recentMembers || [];
  const expiringMemberships = dashboard?.expiringMemberships || [];

  const memberGrowth = getGrowth(
    overview.newMembersThisMonth,
    overview.newMembersPreviousMonth
  );
  const revenueGrowth = getGrowth(
    overview.revenueThisMonth,
    overview.revenuePreviousMonth
  );

  const totalTrendRevenue = useMemo(
    () => revenueTrend.reduce((sum, item) => sum + Number(item.revenue || 0), 0),
    [revenueTrend]
  );
  const totalWeekCheckIns = useMemo(
    () => attendanceTrend.reduce((sum, item) => sum + Number(item.checkIns || 0), 0),
    [attendanceTrend]
  );

  const memberTotal = Math.max(Number(overview.totalMembers || 0), 0);
  const memberBreakdown = [
    {
      label: "Active",
      count: overview.activeMembers || 0,
      color: "bg-emerald-500",
      dot: "bg-emerald-400",
    },
    {
      label: "Inactive",
      count: overview.inactiveMembers || 0,
      color: "bg-zinc-500",
      dot: "bg-zinc-400",
    },
    {
      label: "Suspended",
      count: overview.suspendedMembers || 0,
      color: "bg-amber-500",
      dot: "bg-amber-400",
    },
    {
      label: "Expired",
      count: overview.expiredMembers || 0,
      color: "bg-rose-500",
      dot: "bg-rose-400",
    },
  ];

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-rose-500/20 bg-[#1d2027] p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
            <AlertTriangle size={22} />
          </div>
          <h2 className="text-lg font-semibold text-white">
            Dashboard unavailable
          </h2>
          <p className="mt-2 text-sm text-zinc-400">{error}</p>
          <button
            type="button"
            onClick={() => fetchDashboard(false)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#ff6500] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ff8133]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: "Total Members",
      value: (overview.totalMembers ?? 0).toLocaleString(),
      sublabel: `${overview.activeMembers ?? 0} active · ${overview.newMembersThisMonth ?? 0} new this month`,
      growth: memberGrowth,
      icon: Users,
      iconBg: "bg-[#ff6500]/10 text-[#ff6500]",
      to: "/dashboard/members",
    },
    {
      title: "Monthly Revenue",
      value: formatCurrency(overview.revenueThisMonth),
      sublabel: `Last month: ${formatCurrency(overview.revenuePreviousMonth)}`,
      growth: revenueGrowth,
      icon: Banknote,
      iconBg: "bg-emerald-500/10 text-emerald-400",
      to: "/dashboard/payments",
    },
    {
      title: "Active Subscriptions",
      value: (overview.activeSubscriptions ?? 0).toLocaleString(),
      sublabel:
        (overview.expiringSoon ?? 0) > 0
          ? `${overview.expiringSoon} expiring within 7 days`
          : "None expiring soon",
      badge:
        (overview.expiringSoon ?? 0) > 0
          ? {
              label: `${overview.expiringSoon} expiring`,
              className: "bg-amber-500/10 text-amber-400",
            }
          : {
              label: "Healthy",
              className: "bg-emerald-500/10 text-emerald-400",
            },
      icon: CreditCard,
      iconBg: "bg-violet-500/10 text-violet-400",
      to: "/dashboard/subscriptions",
    },
    {
      title: "Today's Check-ins",
      value: (overview.todayCheckIns ?? 0).toLocaleString(),
      sublabel: `${overview.todayCheckedOut ?? 0} checked out · ${overview.availableTrainers ?? 0} trainers free`,
      badge: {
        label: `${overview.currentlyInside ?? 0} inside`,
        className: "bg-blue-500/10 text-blue-400",
      },
      icon: DoorOpen,
      iconBg: "bg-blue-500/10 text-blue-400",
      to: "/dashboard/attendance",
    },
  ];

  const completedSessions = todayTrainingSessions.filter(
    (s) => String(s?.status || "").toLowerCase() === "completed"
  ).length;

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* ======================================================
          HEADER
      ====================================================== */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2.5 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 font-medium text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Live
            </span>
            <span>{todayFormatted}</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Welcome back, {user?.firstName || "Admin"}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Here is your operational snapshot for Dynamics Gym.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {dashboard?.generatedAt && (
            <span className="hidden text-xs text-zinc-500 sm:inline">
              Updated {formatRelativeTime(dashboard.generatedAt)}
            </span>
          )}
          <button
            type="button"
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#1d2027] px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-[#ff6500]/40 hover:text-white disabled:opacity-60"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* ======================================================
          PENDING PAYMENTS ALERT BANNER
      ====================================================== */}
      {(overview.pendingPayments ?? 0) > 0 && (
        <Link
          to="/dashboard/payments"
          className="group flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 via-[#1d2027] to-[#1d2027] px-5 py-4 transition hover:border-amber-400/40 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <AlertTriangle size={19} />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {overview.pendingPayments} pending payment
                {overview.pendingPayments === 1 ? "" : "s"} awaiting review
              </p>
              <p className="text-xs text-zinc-400">
                Verify customer payment proofs to activate memberships.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 transition group-hover:translate-x-0.5">
            Review payments
            <ArrowRight size={14} />
          </span>
        </Link>
      )}

      {/* ======================================================
          PRIMARY KPI CARDS
      ====================================================== */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              to={card.to}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 transition hover:-translate-y-0.5 hover:border-[#ff6500]/30 hover:shadow-lg hover:shadow-black/20"
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconBg}`}
                >
                  <Icon size={20} />
                </div>

                {card.growth ? (
                  <GrowthBadge growth={card.growth} />
                ) : (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${card.badge.className}`}
                  >
                    {card.badge.label}
                  </span>
                )}
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium text-zinc-400">
                  {card.title}
                </p>
                <p className="mt-1.5 text-2xl font-bold tracking-tight text-white">
                  {card.value}
                </p>
                <p className="mt-2 truncate text-xs text-zinc-500">
                  {card.sublabel}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* ======================================================
          QUICK ACTIONS BAR
      ====================================================== */}
      <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto rounded-2xl border border-white/[0.06] bg-[#1d2027] p-3 sm:flex-wrap sm:overflow-visible">
        <span className="shrink-0 px-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Quick Actions
        </span>
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-[#ff6500]/40 hover:bg-[#ff6500]/10 hover:text-white"
            >
              <Icon size={14} className="text-[#ff6500]" />
              {action.label}
            </Link>
          );
        })}
      </div>

      {/* ======================================================
          CHARTS ROW
      ====================================================== */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Revenue Trend */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] xl:col-span-2">
          <div className="flex flex-col justify-between gap-2 border-b border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Revenue Trend
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Completed payments over the last 6 months
              </p>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-white">
                {formatCurrency(totalTrendRevenue)}
              </span>
              <span className="text-[11px] text-zinc-500">6-mo total</span>
            </div>
          </div>

          <div className="h-[220px] px-2 pb-4 pt-4 sm:h-[270px] sm:px-5 sm:pt-5">
            {totalTrendRevenue === 0 ? (
              <EmptyState
                icon={Banknote}
                title="No completed payments yet"
                subtitle="Revenue history will appear here once payments are approved."
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={revenueTrend}
                  margin={{ top: 8, right: 12, left: -8, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ff6500" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#ff6500" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    strokeDasharray="3 5"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#71717a", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={formatCompact}
                    tick={{ fill: "#71717a", fontSize: 11 }}
                  />
                  <Tooltip content={<RevenueTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#ff6500"
                    strokeWidth={2.5}
                    fill="url(#revGradient)"
                    activeDot={{ r: 5, fill: "#ff6500", stroke: "#1d2027", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* 7-Day Attendance */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027]">
          <div className="flex items-start justify-between gap-2 border-b border-white/[0.06] px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                7-Day Attendance
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Daily member check-ins
              </p>
            </div>
            <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-400">
              {totalWeekCheckIns} total
            </span>
          </div>

          <div className="h-[220px] px-2 pb-4 pt-4 sm:h-[270px] sm:px-5 sm:pt-5">
            {totalWeekCheckIns === 0 ? (
              <EmptyState
                icon={DoorOpen}
                title="No check-ins this week"
                subtitle="Daily attendance bars populate automatically as members check in."
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={attendanceTrend}
                  margin={{ top: 8, right: 6, left: -24, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    strokeDasharray="3 5"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#71717a", fontSize: 12 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#71717a", fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.03)" }}
                    content={<AttendanceTooltip />}
                  />
                  <Bar
                    dataKey="checkIns"
                    fill="#3b82f6"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* ======================================================
          OPERATIONS ROW
      ====================================================== */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recent Payments */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027]">
          <SectionHeader
            title="Recent Payments"
            subtitle="Latest completed transactions"
            actionTo="/dashboard/payments"
          />
          {recentPayments.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No recent payments"
              subtitle="Completed payments will show up here."
            />
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {recentPayments.map((payment) => (
                <Link
                  key={payment._id}
                  to={`/dashboard/payments/${payment._id}`}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-white/[0.025]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                      <Banknote size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-100">
                        {payment.member?.user?.firstName || "Unknown"}{" "}
                        {payment.member?.user?.lastName || "Member"}
                      </p>
                      <p className="truncate text-[11px] text-zinc-500">
                        {formatMethod(payment.method)} ·{" "}
                        {formatRelativeTime(payment.paymentDate)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-emerald-400">
                    +{formatCompact(payment.amount)} {payment.currency || "ETB"}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Check-ins */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027]">
          <SectionHeader
            title="Recent Check-ins"
            subtitle="Latest gym floor activity"
            actionTo="/dashboard/attendance"
          />
          {recentCheckIns.length === 0 ? (
            <EmptyState
              icon={DoorOpen}
              title="No check-ins yet"
              subtitle="Member arrivals appear here in real time."
            />
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {recentCheckIns.map((attendance) => {
                const first = attendance.member?.user?.firstName || "";
                const last = attendance.member?.user?.lastName || "";
                const isInside =
                  !attendance.checkOut &&
                  attendance.status === "checked_in";

                return (
                  <div
                    key={attendance._id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-xs font-semibold text-zinc-200">
                        {getInitials(first, last)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-100">
                          {first || "Unknown"} {last || "Member"}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {formatRelativeTime(attendance.checkIn)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        isInside
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-white/[0.06] text-zinc-400"
                      }`}
                    >
                      {isInside ? "Inside" : "Left"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Member Breakdown & Trainers */}
        <div className="flex flex-col rounded-2xl border border-white/[0.06] bg-[#1d2027]">
          <SectionHeader
            title="Membership Health"
            subtitle="Member statuses & trainer capacity"
            actionTo="/dashboard/members"
            actionLabel="Manage"
          />

          <div className="flex flex-1 flex-col justify-between gap-5 p-5">
            <div>
              <div className="mb-2.5 flex items-center justify-between text-xs">
                <span className="text-zinc-400">Member distribution</span>
                <span className="font-semibold text-white">
                  {memberTotal} total
                </span>
              </div>

              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                {memberTotal > 0 &&
                  memberBreakdown.map((item) => {
                    const pct = (item.count / memberTotal) * 100;
                    if (pct <= 0) return null;
                    return (
                      <div
                        key={item.label}
                        className={item.color}
                        style={{ width: `${pct}%` }}
                        title={`${item.label}: ${item.count}`}
                      />
                    );
                  })}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {memberBreakdown.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2"
                  >
                    <span className="flex items-center gap-2 text-xs text-zinc-400">
                      <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                      {item.label}
                    </span>
                    <span className="text-xs font-semibold text-white">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#161920] p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ff6500]/10 text-[#ff6500]">
                    <Dumbbell size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Trainers</p>
                    <p className="text-[11px] text-zinc-500">
                      {overview.activeTrainers ?? 0} active of{" "}
                      {overview.totalTrainers ?? 0}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                  {overview.availableTrainers ?? 0} available
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================
          BOTTOM ROW
      ====================================================== */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Today's Training Sessions */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027]">
          <SectionHeader
            title="Today's Sessions"
            subtitle={`${completedSessions} of ${todayTrainingSessions.length} completed`}
            actionTo="/dashboard/training-sessions"
          />
          {todayTrainingSessions.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No sessions scheduled today"
              subtitle="Personal training sessions for today appear here."
            />
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {todayTrainingSessions.map((session) => (
                <div
                  key={session._id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-100">
                      {session.title || session.sessionType || "Training Session"}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                      {session.member?.user?.firstName || "Member"} ·{" "}
                      {session.startTime || "--"} – {session.endTime || "--"}
                    </p>
                  </div>
                  <SessionBadge status={session.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expiring Soon */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027]">
          <SectionHeader
            title="Expiring Within 7 Days"
            subtitle="Follow up to retain members"
            actionTo="/dashboard/subscriptions"
          />
          {expiringMemberships.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="All clear"
              subtitle="No active subscriptions expire in the next 7 days."
            />
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {expiringMemberships.map((sub) => {
                const daysLeft = getDaysUntil(sub.endDate);
                return (
                  <Link
                    key={sub._id}
                    to={`/dashboard/subscriptions/${sub._id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-white/[0.025]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-100">
                        {sub.member?.user?.firstName || "Unknown"}{" "}
                        {sub.member?.user?.lastName || "Member"}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                        {sub.plan?.name || "Subscription"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        daysLeft !== null && daysLeft <= 2
                          ? "bg-rose-500/10 text-rose-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {daysLeft === 0
                        ? "Today"
                        : `${daysLeft}d left`}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Recently Joined Members */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027]">
          <SectionHeader
            title="Recently Joined"
            subtitle="Newest members at Dynamics"
            actionTo="/dashboard/members"
          />
          {recentMembers.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No members yet"
              subtitle="Newly registered members will appear here."
            />
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {recentMembers.map((member) => {
                const first = member.user?.firstName || "";
                const last = member.user?.lastName || "";
                return (
                  <Link
                    key={member._id}
                    to={`/dashboard/members/${member._id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-white/[0.025]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ff6500]/10 text-xs font-semibold text-[#ff6500]">
                        {getInitials(first, last)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-100">
                          {first || "Unknown"} {last || "Member"}
                        </p>
                        <p className="truncate text-[11px] text-zinc-500">
                          {member.user?.email || "No email"}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] text-zinc-500">
                      {formatRelativeTime(member.joinedAt)}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
