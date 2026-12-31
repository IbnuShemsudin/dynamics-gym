import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  BarChart3,
  TrendingUp,
  Users,
  UserPlus,
  CalendarCheck,
  Dumbbell,
  DollarSign,
  Activity,
  RefreshCw,
  Download,
  CheckCircle2,
  Clock3,
  XCircle,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

// ============================================================
// API
// ============================================================

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

// ============================================================
// REPORTS
// ============================================================

const Reports = () => {
  const { user } = useAuth();

  const [dateRange, setDateRange] =
    useState("8m");

  const [report, setReport] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  // ============================================================
  // FETCH REPORT
  // ============================================================

  const fetchReport = async (
    selectedRange = dateRange
  ) => {
    try {
      setError("");

      const token =
        localStorage.getItem(
          "accessToken"
        );

      const response = await fetch(
        `${API_URL}/reports/overview?range=${selectedRange}`,
        {
          method: "GET",

          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type":
              "application/json",
          },
        }
      );

      const result =
        await response.json();

      console.log(
        "REPORT DATA FROM API:",
        result
      );

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Failed to load report"
        );
      }

      if (
        !result.data ||
        typeof result.data !== "object"
      ) {
        throw new Error(
          "Invalid report data received from server"
        );
      }

      setReport(result.data);
    } catch (err) {
      console.error(
        "REPORT ERROR:",
        err
      );

      setError(
        err.message ||
          "Unable to load report"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ============================================================
  // INITIAL LOAD
  // ============================================================

  useEffect(() => {
    if (user) {
      fetchReport(dateRange);
    }
  }, [user]);

  // ============================================================
  // RANGE CHANGE
  // ============================================================

  useEffect(() => {
    if (!loading) {
      fetchReport(dateRange);
    }
  }, [dateRange]);

  // ============================================================
  // REFRESH
  // ============================================================

  const handleRefresh = () => {
    setRefreshing(true);
    fetchReport(dateRange);
  };

  // ============================================================
  // EXPORT
  // ============================================================

  const handleExport = () => {
    if (!report) return;

    const rows = [
      [
        "Report",
        "Value",
      ],

      [
        "Total Revenue",
        safeOverview.totalRevenue,
      ],

      [
        "Total Members",
        safeOverview.totalMembers,
      ],

      [
        "Active Members",
        safeOverview.activeMembers,
      ],

      [
        "New Members",
        safeOverview.newMembers,
      ],

      [
        "Attendance Check-ins",
        safeAttendance.totalCheckIns,
      ],

      [
        "Attendance Coverage",
        `${safeAttendance.coverage}%`,
      ],

      [
        "Training Sessions",
        safeSessions.total,
      ],

      [
        "Completed Sessions",
        safeSessions.completed,
      ],

      [
        "Scheduled Sessions",
        safeSessions.scheduled,
      ],

      [
        "Cancelled Sessions",
        safeSessions.cancelled,
      ],

      [
        "Completion Rate",
        `${safeSessions.completionRate}%`,
      ],
    ];

    const csv =
      rows
        .map((row) =>
          row
            .map((value) =>
              `"${String(value).replaceAll(
                '"',
                '""'
              )}"`
            )
            .join(",")
        )
        .join("\n");

    const blob = new Blob(
      [csv],
      {
        type:
          "text/csv;charset=utf-8;",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      `dynamics-gym-report-${dateRange}.csv`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // ============================================================
  // SAFE DATA
  // ============================================================

  const {
    overview = {},
    membership = {},
    attendance = {},
    sessions = {},
    trainerPerformance = [],
    revenue = [],
  } = report || {};

  const safeOverview = {
    totalRevenue: 0,
    totalMembers: 0,
    activeMembers: 0,
    newMembers: 0,
    attendanceCount: 0,
    attendanceCoverage: 0,
    currentlyInside: 0,
    ...overview,
  };

  const safeMembership = {
    active: 0,
    pending: 0,
    expired: 0,
    cancelled: 0,
    suspended: 0,
    total: 0,
    ...membership,
  };

  const safeAttendance = {
    totalCheckIns: 0,
    uniqueMembers: 0,
    currentlyInside: 0,
    coverage: 0,
    ...attendance,
  };

  const safeSessions = {
    total: 0,
    completed: 0,
    scheduled: 0,
    cancelled: 0,
    completionRate: 0,
    ...sessions,
  };

  const safeTrainerPerformance =
    Array.isArray(trainerPerformance)
      ? trainerPerformance
      : [];

  const safeRevenue =
    Array.isArray(revenue)
      ? revenue
      : [];

  // ============================================================
  // CALCULATIONS
  // ============================================================

  const maxRevenue = useMemo(() => {
    if (!safeRevenue.length) {
      return 1;
    }

    return Math.max(
      ...safeRevenue.map(
        (item) =>
          Number(item?.value) || 0
      ),
      1
    );
  }, [safeRevenue]);

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111318] p-6 text-white">
        <div className="mb-8 h-10 w-64 animate-pulse rounded-lg bg-[#1d2027]" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map(
            (item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl bg-[#1d2027]"
              />
            )
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.7fr_1fr]">
          <div className="h-[390px] animate-pulse rounded-2xl bg-[#1d2027]" />

          <div className="h-[390px] animate-pulse rounded-2xl bg-[#1d2027]" />
        </div>
      </div>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error) {
    return (
      <div className="min-h-screen bg-[#111318] p-6 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-400/10 bg-[#1d2027] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-400/10">
            <XCircle
              className="text-red-400"
              size={26}
            />
          </div>

          <h2 className="mt-5 text-xl font-bold">
            Unable to load reports
          </h2>

          <p className="mt-2 text-sm text-zinc-500">
            {error}
          </p>

          <button
            onClick={() => {
              setLoading(true);
              fetchReport(dateRange);
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#ff6500] px-5 py-3 text-sm font-bold"
          >
            <RefreshCw size={16} />

            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ============================================================
  // DATA
  // ============================================================

  const membershipData = [
    {
      label: "Active",
      value: safeMembership.active,
      percentage:
        safeMembership.total > 0
          ? Math.round(
              (safeMembership.active /
                safeMembership.total) *
                100
            )
          : 0,
      icon: Users,
      className:
        "text-emerald-400",
      bg:
        "bg-emerald-400/10",
    },

    {
      label: "Pending",
      value: safeMembership.pending,
      percentage:
        safeMembership.total > 0
          ? Math.round(
              (safeMembership.pending /
                safeMembership.total) *
                100
            )
          : 0,
      icon: Clock3,
      className:
        "text-amber-400",
      bg:
        "bg-amber-400/10",
    },

    {
      label: "Expired",
      value: safeMembership.expired,
      percentage:
        safeMembership.total > 0
          ? Math.round(
              (safeMembership.expired /
                safeMembership.total) *
                100
            )
          : 0,
      icon: XCircle,
      className:
        "text-red-400",
      bg:
        "bg-red-400/10",
    },

    {
      label: "Cancelled",
      value: safeMembership.cancelled,
      percentage:
        safeMembership.total > 0
          ? Math.round(
              (safeMembership.cancelled /
                safeMembership.total) *
                100
            )
          : 0,
      icon: Activity,
      className:
        "text-zinc-400",
      bg:
        "bg-zinc-500/10",
    },
  ];

  const sessionStats = [
    {
      label: "Total Sessions",
      value: safeSessions.total,
      icon: CalendarCheck,
      className:
        "text-[#ff8133]",
      bg:
        "bg-[#ff6500]/10",
    },

    {
      label: "Completed",
      value: safeSessions.completed,
      icon: CheckCircle2,
      className:
        "text-emerald-400",
      bg:
        "bg-emerald-400/10",
    },

    {
      label: "Scheduled",
      value: safeSessions.scheduled,
      icon: Clock3,
      className:
        "text-blue-400",
      bg:
        "bg-blue-400/10",
    },

    {
      label: "Cancelled",
      value: safeSessions.cancelled,
      icon: XCircle,
      className:
        "text-red-400",
      bg:
        "bg-red-400/10",
    },
  ];

  return (
    <div className="min-h-screen bg-[#111318] p-4 text-white sm:p-6 lg:p-8">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-8 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

        <div>
          <div className="mb-2 flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#ff6500]/20 bg-[#ff6500]/10">
              <BarChart3
                size={20}
                className="text-[#ff6500]"
              />
            </div>

            <span className="text-sm font-semibold tracking-wide text-[#ff6500]">
              DYNAMICS GYM
            </span>

          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            Reports & Analytics
          </h1>

          <p className="mt-1 text-sm text-zinc-500">
            Real-time gym performance from your database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          {/* RANGE */}

          <div className="relative">

            <select
              value={dateRange}
              onChange={(e) =>
                setDateRange(
                  e.target.value
                )
              }
              className="appearance-none rounded-xl border border-white/[0.06] bg-[#1d2027] py-3 pl-4 pr-10 text-sm text-zinc-200 outline-none transition hover:border-white/10 focus:border-[#ff6500]/40"
            >
              <option value="7d">
                Last 7 Days
              </option>

              <option value="30d">
                Last 30 Days
              </option>

              <option value="3m">
                Last 3 Months
              </option>

              <option value="6m">
                Last 6 Months
              </option>

              <option value="8m">
                Last 8 Months
              </option>

              <option value="year">
                This Year
              </option>
            </select>

            <ChevronDown
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />

          </div>

          {/* REFRESH */}

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-[#1d2027] px-4 py-3 text-sm font-medium text-zinc-300 transition hover:border-white/10 hover:bg-[#242730] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh
          </button>

          {/* EXPORT */}

          <button
            onClick={handleExport}
            className="flex items-center gap-2 rounded-xl bg-[#ff6500] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/10 transition hover:bg-[#ff751a]"
          >
            <Download size={16} />

            Export Report
          </button>

        </div>
      </div>

      {/* =====================================================
          KPI CARDS
      ===================================================== */}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <KpiCard
          label="Total Revenue"
          value={`${Number(
            safeOverview.totalRevenue
          ).toLocaleString()} ETB`}
          icon={DollarSign}
          iconClass="text-[#ff6500]"
          iconBg="bg-[#ff6500]/10"
        />

        <KpiCard
          label="Total Members"
          value={Number(
            safeOverview.totalMembers
          ).toLocaleString()}
          icon={Users}
          iconClass="text-[#ff8133]"
          iconBg="bg-[#ff6500]/10"
        />

        <KpiCard
          label="New Members"
          value={Number(
            safeOverview.newMembers
          ).toLocaleString()}
          icon={UserPlus}
          iconClass="text-blue-400"
          iconBg="bg-blue-400/10"
        />

        <KpiCard
          label="Attendance Coverage"
          value={`${safeAttendance.coverage}%`}
          icon={CalendarCheck}
          iconClass="text-emerald-400"
          iconBg="bg-emerald-400/10"
        />

      </div>

      {/* =====================================================
          REVENUE + MEMBERSHIP
      ===================================================== */}

      <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.7fr_1fr]">

        {/* REVENUE */}

        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 sm:p-6">

          <div className="mb-8 flex items-start justify-between">

            <div>

              <h2 className="text-base font-bold">
                Revenue Overview
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Payment revenue for selected period
              </p>

            </div>

            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <span className="h-2 w-2 rounded-full bg-[#ff6500]" />
              Revenue
            </div>

          </div>

          <div className="relative h-[280px]">

            <div className="absolute inset-0 flex flex-col justify-between">

              {[0, 1, 2, 3, 4].map(
                (line) => (
                  <div
                    key={line}
                    className="border-t border-white/[0.04]"
                  />
                )
              )}

            </div>

            <div className="absolute inset-x-0 bottom-0 top-2 flex items-end justify-between gap-2 sm:gap-4">

              {safeRevenue.map(
                (item) => {

                  const numericValue =
                    Number(item?.value) || 0;

                  const height =
                    (numericValue /
                      maxRevenue) *
                    100;

                  return (
                    <div
                      key={`${item?.year}-${item?.monthNumber}`}
                      className="group flex h-full flex-1 flex-col justify-end"
                    >

                      <div className="relative flex flex-1 items-end justify-center">

                        <div
                          style={{
                            height: `${Math.max(
                              height,
                              numericValue > 0
                                ? 3
                                : 0
                            )}%`,
                          }}
                          className="relative w-full max-w-[44px] rounded-t-lg bg-[#ff6500] opacity-70 transition-all duration-300 group-hover:opacity-100"
                        >

                          <div className="absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#111318] px-2 py-1 text-[10px] font-bold text-white shadow-xl group-hover:block">
                            {numericValue.toLocaleString()} ETB
                          </div>

                        </div>

                      </div>

                      <span className="mt-3 text-center text-[10px] text-zinc-600">
                        {item?.month || ""}
                      </span>

                    </div>
                  );
                }
              )}

            </div>

          </div>

        </div>

        {/* MEMBERSHIP */}

        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 sm:p-6">

          <div className="mb-6">

            <h2 className="text-base font-bold">
              Membership Overview
            </h2>

            <p className="mt-1 text-xs text-zinc-500">
              Subscription status from database
            </p>

          </div>

          <div className="space-y-5">

            {membershipData.map(
              (item) => {

                const Icon =
                  item.icon;

                return (
                  <div
                    key={item.label}
                  >

                    <div className="mb-2 flex items-center justify-between">

                      <div className="flex items-center gap-3">

                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.bg}`}
                        >
                          <Icon
                            size={16}
                            className={
                              item.className
                            }
                          />
                        </div>

                        <span className="text-sm text-zinc-300">
                          {item.label}
                        </span>

                      </div>

                      <div>

                        <span className="text-sm font-bold">
                          {item.value}
                        </span>

                        <span className="ml-2 text-[10px] text-zinc-600">
                          {item.percentage}%
                        </span>

                      </div>

                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.04]">

                      <div
                        style={{
                          width: `${item.percentage}%`,
                        }}
                        className={`h-full rounded-full ${item.className.replace(
                          "text-",
                          "bg-"
                        )}`}
                      />

                    </div>

                  </div>
                );
              }
            )}

          </div>

          <div className="mt-7 border-t border-white/[0.06] pt-5">

            <div className="flex items-center justify-between">

              <span className="text-xs text-zinc-500">
                Total subscriptions
              </span>

              <span className="text-lg font-black">
                {safeMembership.total}
              </span>

            </div>

          </div>

        </div>

      </div>

      {/* =====================================================
          ATTENDANCE + TRAINING
      ===================================================== */}

      <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* ATTENDANCE */}

        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 sm:p-6">

          <div className="mb-6 flex items-start justify-between">

            <div>

              <h2 className="text-base font-bold">
                Attendance Overview
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Real attendance activity
              </p>

            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10">
              <CalendarCheck
                size={18}
                className="text-emerald-400"
              />
            </div>

          </div>

          <div className="grid grid-cols-3 gap-3">

            <StatBox
              icon={CheckCircle2}
              value={
                safeAttendance.totalCheckIns
              }
              label="Check-ins"
              color="text-emerald-400"
            />

            <StatBox
              icon={Users}
              value={
                safeAttendance.uniqueMembers
              }
              label="Members"
              color="text-[#ff8133]"
            />

            <StatBox
              icon={Clock3}
              value={
                safeAttendance.currentlyInside
              }
              label="Inside now"
              color="text-amber-400"
            />

          </div>

          <div className="mt-6">

            <div className="mb-2 flex items-center justify-between">

              <span className="text-xs text-zinc-500">
                Member attendance coverage
              </span>

              <span className="text-sm font-bold text-emerald-400">
                {safeAttendance.coverage}%
              </span>

            </div>

            <div className="h-2 overflow-hidden rounded-full bg-white/[0.04]">

              <div
                style={{
                  width: `${safeAttendance.coverage}%`,
                }}
                className="h-full rounded-full bg-emerald-400"
              />

            </div>

          </div>

        </div>

        {/* TRAINING */}

        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 sm:p-6">

          <div className="mb-6 flex items-start justify-between">

            <div>

              <h2 className="text-base font-bold">
                Training Sessions
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Training session performance
              </p>

            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff6500]/10">
              <Dumbbell
                size={18}
                className="text-[#ff6500]"
              />
            </div>

          </div>

          <div className="grid grid-cols-2 gap-3">

            {sessionStats.map(
              (item) => {

                const Icon =
                  item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-[#181b21] p-4"
                  >

                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.bg}`}
                    >
                      <Icon
                        size={16}
                        className={
                          item.className
                        }
                      />
                    </div>

                    <div>

                      <p className="text-lg font-black">
                        {item.value}
                      </p>

                      <p className="text-[10px] text-zinc-600">
                        {item.label}
                      </p>

                    </div>

                  </div>
                );
              }
            )}

          </div>

          <div className="mt-5 rounded-xl border border-[#ff6500]/10 bg-[#ff6500]/5 p-4">

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">

                <TrendingUp
                  size={18}
                  className="text-[#ff6500]"
                />

                <div>

                  <p className="text-xs font-semibold">
                    Completion Rate
                  </p>

                  <p className="mt-1 text-[10px] text-zinc-600">
                    Completed sessions / total sessions
                  </p>

                </div>

              </div>

              <span className="text-lg font-black text-[#ff6500]">
                {safeSessions.completionRate}%
              </span>

            </div>

          </div>

        </div>

      </div>

      {/* =====================================================
          TRAINER PERFORMANCE
      ===================================================== */}

      <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 sm:p-6">

        <div className="mb-6">

          <h2 className="text-base font-bold">
            Trainer Performance
          </h2>

          <p className="mt-1 text-xs text-zinc-500">
            Training session completion by trainer
          </p>

        </div>

        {safeTrainerPerformance.length === 0 ? (

          <div className="py-12 text-center">

            <Dumbbell
              size={32}
              className="mx-auto text-zinc-700"
            />

            <p className="mt-3 text-sm text-zinc-500">
              No training session data for this period.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[650px]">

              <thead>

                <tr className="border-b border-white/[0.06] text-left">

                  <th className="pb-4 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    Trainer
                  </th>

                  <th className="pb-4 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    Sessions
                  </th>

                  <th className="pb-4 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    Completed
                  </th>

                  <th className="pb-4 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    Completion
                  </th>

                  <th className="pb-4 text-right text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    Performance
                  </th>

                </tr>

              </thead>

              <tbody>

                {safeTrainerPerformance.map(
                  (trainer, index) => {

                    const name =
                      trainer?.name?.trim() ||
                      `Trainer #${index + 1}`;

                    const initials =
                      name
                        .split(" ")
                        .map(
                          (part) =>
                            part[0]
                        )
                        .join("")
                        .slice(0, 2)
                        .toUpperCase();

                    const trainerRate =
                      Number(
                        trainer?.rate
                      ) || 0;

                    return (
                      <tr
                        key={
                          trainer?._id ||
                          `trainer-${index}`
                        }
                        className="border-b border-white/[0.04] last:border-0"
                      >

                        <td className="py-4">

                          <div className="flex items-center gap-3">

                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff6500]/10 text-xs font-bold text-[#ff6500]">
                              {initials}
                            </div>

                            <div>

                              <p className="text-sm font-semibold">
                                {name}
                              </p>

                              <p className="text-[10px] text-zinc-600">
                                Trainer #{index + 1}
                              </p>

                            </div>

                          </div>

                        </td>

                        <td className="py-4 text-sm text-zinc-300">
                          {trainer?.sessions ?? 0}
                        </td>

                        <td className="py-4 text-sm text-zinc-300">
                          {trainer?.completed ?? 0}
                        </td>

                        <td className="py-4">

                          <div className="flex items-center gap-3">

                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/[0.04]">

                              <div
                                style={{
                                  width: `${trainerRate}%`,
                                }}
                                className="h-full rounded-full bg-emerald-400"
                              />

                            </div>

                            <span className="text-xs font-semibold text-emerald-400">
                              {trainerRate}%
                            </span>

                          </div>

                        </td>

                        <td className="py-4 text-right">

                          {trainerRate >= 90 ? (

                            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold text-emerald-400">

                              <TrendingUp size={12} />

                              Excellent

                            </span>

                          ) : (

                            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold text-amber-400">

                              <TrendingUp size={12} />

                              Good

                            </span>

                          )}

                        </td>

                      </tr>
                    );
                  }
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* =====================================================
          INSIGHTS
      ===================================================== */}

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">

        <InsightCard
          icon={DollarSign}
          title="Revenue performance"
          description={`The gym generated ${Number(
            safeOverview.totalRevenue
          ).toLocaleString()} ETB during the selected period.`}
          type="positive"
        />

        <InsightCard
          icon={Users}
          title="Membership"
          description={`${safeOverview.activeMembers} members currently have an active membership status.`}
          type="positive"
        />

        <InsightCard
          icon={Activity}
          title="Attendance"
          description={`${safeAttendance.uniqueMembers} unique members visited during the selected period.`}
          type="warning"
        />

      </div>

    </div>
  );
};

// ============================================================
// KPI CARD
// ============================================================

const KpiCard = ({
  label,
  value,
  icon: Icon,
  iconClass,
  iconBg,
}) => {
  return (
    <div className="group rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 transition hover:border-[#ff6500]/20">

      <div className="flex items-start justify-between">

        <div>

          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            {label}
          </p>

          <h2 className="mt-3 text-2xl font-black">
            {value}
          </h2>

        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}
        >

          <Icon
            size={20}
            className={iconClass}
          />

        </div>

      </div>

    </div>
  );
};

// ============================================================
// STAT BOX
// ============================================================

const StatBox = ({
  icon: Icon,
  value,
  label,
  color,
}) => {
  return (
    <div className="rounded-xl border border-white/[0.05] bg-[#181b21] p-4">

      <Icon
        size={17}
        className={color}
      />

      <p className="mt-4 text-xl font-black">
        {value}
      </p>

      <p className="mt-1 text-[11px] text-zinc-600">
        {label}
      </p>

    </div>
  );
};

// ============================================================
// INSIGHT
// ============================================================

const InsightCard = ({
  icon: Icon,
  title,
  description,
  type,
}) => {

  const positive =
    type === "positive";

  return (
    <div
      className={`
        rounded-2xl
        border
        p-5
        ${
          positive
            ? "border-emerald-400/10 bg-emerald-400/[0.03]"
            : "border-amber-400/10 bg-amber-400/[0.03]"
        }
      `}
    >

      <div className="flex items-start gap-3">

        <div
          className={`
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-lg
            ${
              positive
                ? "bg-emerald-400/10"
                : "bg-amber-400/10"
            }
          `}
        >

          <Icon
            size={17}
            className={
              positive
                ? "text-emerald-400"
                : "text-amber-400"
            }
          />

        </div>

        <div>

          <h3 className="text-sm font-bold">
            {title}
          </h3>

          <p className="mt-1 text-xs leading-5 text-zinc-500">
            {description}
          </p>

        </div>

      </div>

    </div>
  );
};

export default Reports;