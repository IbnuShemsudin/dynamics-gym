import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  RefreshCw,
  Plus,
  CreditCard,
  CalendarDays,
  UserRound,
  ChevronRight,
  Loader2,
  AlertCircle,
  Filter,
} from "lucide-react";

import { getSubscriptions } from "../api/subscriptionApi";

const Subscriptions = () => {
  const navigate = useNavigate();

  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] =
    useState("all");

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = async (
    isRefresh = false
  ) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response =
        await getSubscriptions();

      console.log(
        "SUBSCRIPTIONS RESPONSE:",
        response
      );

      const data =
        response?.data?.subscriptions ||
        response?.data ||
        [];

      setSubscriptions(
        Array.isArray(data)
          ? data
          : []
      );
    } catch (err) {
      console.error(
        "SUBSCRIPTIONS ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to load subscriptions."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filteredSubscriptions =
    useMemo(() => {
      return subscriptions.filter(
        (subscription) => {
          const member =
            subscription.member;

          const user =
            member?.user || {};

          const name =
            `${user.firstName || ""} ${
              user.lastName || ""
            }`.toLowerCase();

          const memberNumber =
            (
              member?.memberNumber || ""
            ).toLowerCase();

          const searchValue =
            search.toLowerCase().trim();

          const matchesSearch =
            !searchValue ||
            name.includes(searchValue) ||
            memberNumber.includes(
              searchValue
            );

          const matchesStatus =
            status === "all" ||
            subscription.status === status;

          const matchesPayment =
            paymentStatus === "all" ||
            subscription.paymentStatus ===
              paymentStatus;

          return (
            matchesSearch &&
            matchesStatus &&
            matchesPayment
          );
        }
      );
    }, [
      subscriptions,
      search,
      status,
      paymentStatus,
    ]);

  const stats = useMemo(() => {
    const active =
      subscriptions.filter(
        (item) =>
          item.status === "active"
      ).length;

    const expired =
      subscriptions.filter(
        (item) =>
          item.status === "expired"
      ).length;

    const cancelled =
      subscriptions.filter(
        (item) =>
          item.status === "cancelled"
      ).length;

    const paid =
      subscriptions.filter(
        (item) =>
          item.paymentStatus === "paid"
      ).length;

    return {
      total: subscriptions.length,
      active,
      expired,
      cancelled,
      paid,
    };
  }, [subscriptions]);

  return (
    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff6500]">
            Membership
          </p>

          <h1 className="mt-1 text-2xl font-black tracking-tight text-white">
            Subscriptions
          </h1>

          <p className="mt-1 text-xs text-zinc-500">
            Manage gym memberships and subscription status.
          </p>
        </div>

        <div className="flex gap-2">

          <button
            onClick={() =>
              loadSubscriptions(true)
            }
            disabled={refreshing}
            className="flex h-10 items-center gap-2 rounded-lg border border-white/[0.06] bg-[#1d2027] px-4 text-xs font-semibold text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh
          </button>

          <button
            onClick={() =>
              navigate(
                "/dashboard/subscriptions/new"
              )
            }
            className="flex h-10 items-center gap-2 rounded-lg bg-[#ff6500] px-4 text-xs font-bold text-white shadow-lg shadow-orange-500/10 transition hover:bg-orange-500"
          >
            <Plus size={16} />

            New Subscription
          </button>

        </div>

      </div>

      {/* Stats */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

        <StatCard
          icon={CreditCard}
          label="Total"
          value={stats.total}
        />

        <StatCard
          icon={CalendarDays}
          label="Active"
          value={stats.active}
          accent
        />

        <StatCard
          icon={AlertCircle}
          label="Expired"
          value={stats.expired}
        />

        <StatCard
          icon={CreditCard}
          label="Cancelled"
          value={stats.cancelled}
        />

        <StatCard
          icon={UserRound}
          label="Paid"
          value={stats.paid}
        />

      </div>

      {/* Filters */}

      <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-4">

        <div className="flex flex-col gap-3 xl:flex-row">

          <div className="relative flex-1">

            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="Search member name or member number..."
              className="h-10 w-full rounded-lg border border-white/[0.06] bg-[#15171c] pl-10 pr-4 text-xs text-white outline-none placeholder:text-zinc-700 focus:border-[#ff6500]/40"
            />

          </div>

          <div className="flex items-center gap-2">

            <Filter
              size={15}
              className="text-zinc-600"
            />

            <select
              value={status}
              onChange={(event) =>
                setStatus(
                  event.target.value
                )
              }
              className="h-10 rounded-lg border border-white/[0.06] bg-[#15171c] px-3 text-xs text-zinc-400 outline-none"
            >
              <option value="all">
                All Status
              </option>
              <option value="active">
                Active
              </option>
              <option value="expired">
                Expired
              </option>
              <option value="cancelled">
                Cancelled
              </option>
            </select>

            <select
              value={paymentStatus}
              onChange={(event) =>
                setPaymentStatus(
                  event.target.value
                )
              }
              className="h-10 rounded-lg border border-white/[0.06] bg-[#15171c] px-3 text-xs text-zinc-400 outline-none"
            >
              <option value="all">
                All Payments
              </option>
              <option value="paid">
                Paid
              </option>
              <option value="pending">
                Pending
              </option>
              <option value="failed">
                Failed
              </option>
              <option value="refunded">
                Refunded
              </option>
            </select>

          </div>

        </div>

      </div>

      {/* Error */}

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-500/10 bg-red-500/5 px-4 py-3">

          <div className="flex items-center gap-3">

            <AlertCircle
              size={17}
              className="text-red-400"
            />

            <p className="text-xs text-red-400">
              {error}
            </p>

          </div>

          <button
            onClick={() =>
              loadSubscriptions()
            }
            className="text-xs font-bold text-red-400 hover:text-red-300"
          >
            Try Again
          </button>

        </div>
      )}

      {/* Table */}

      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1d2027]">

        <div className="overflow-x-auto">

          <table className="w-full min-w-[900px]">

            <thead>
              <tr className="border-b border-white/[0.06]">

                <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Member
                </th>

                <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Subscription
                </th>

                <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Period
                </th>

                <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Price
                </th>

                <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Payment
                </th>

                <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Status
                </th>

                <th className="px-5 py-4" />

              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>

                  <td
                    colSpan="7"
                    className="px-5 py-16 text-center"
                  >

                    <Loader2
                      size={22}
                      className="mx-auto animate-spin text-[#ff6500]"
                    />

                    <p className="mt-3 text-xs text-zinc-600">
                      Loading subscriptions...
                    </p>

                  </td>

                </tr>
              ) : filteredSubscriptions.length ===
                0 ? (
                <tr>

                  <td
                    colSpan="7"
                    className="px-5 py-16 text-center"
                  >

                    <CreditCard
                      size={28}
                      className="mx-auto text-zinc-700"
                    />

                    <p className="mt-3 text-sm font-semibold text-zinc-500">
                      No subscriptions found
                    </p>

                    <p className="mt-1 text-xs text-zinc-700">
                      Try changing your filters or create a new subscription.
                    </p>

                  </td>

                </tr>
              ) : (
                filteredSubscriptions.map(
                  (subscription) => (
                    <SubscriptionRow
                      key={
                        subscription._id
                      }
                      subscription={
                        subscription
                      }
                      navigate={
                        navigate
                      }
                    />
                  )
                )
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
};

/* -----------------------------------------
   Subscription Row
----------------------------------------- */

const SubscriptionRow = ({
  subscription,
  navigate,
}) => {
  const member =
    subscription.member || {};

  const user =
    member.user || {};

  const name =
    `${user.firstName || "Unknown"} ${
      user.lastName || ""
    }`.trim();

  const initials =
    `${user.firstName?.[0] || "M"}${
      user.lastName?.[0] || ""
    }`;

  return (
    <tr
      className="border-b border-white/[0.04] transition hover:bg-white/[0.02]"
    >

      {/* Member */}

      <td className="px-5 py-4">

        <button
          onClick={() =>
            member._id &&
            navigate(
              `/dashboard/members/${member._id}`
            )
          }
          className="flex items-center gap-3 text-left"
        >

          {member.profileImage ||
          user.profileImage ? (
            <img
              src={
                member.profileImage ||
                user.profileImage
              }
              alt={name}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ff6500]/10 text-xs font-bold text-[#ff6500]">
              {initials}
            </div>
          )}

          <div className="min-w-0">

            <p className="truncate text-xs font-semibold text-white hover:text-[#ff6500]">
              {name}
            </p>

            <p className="mt-0.5 text-[10px] text-zinc-600">
              {member.memberNumber ||
                "No member number"}
            </p>

          </div>

        </button>

      </td>

      {/* Plan */}

      <td className="px-5 py-4">

        <p className="text-xs font-semibold text-zinc-300">
          {subscription.plan?.name ||
            subscription.plan?.title ||
            "Membership Plan"}
        </p>

        <p className="mt-0.5 text-[10px] text-zinc-600">
          {subscription.autoRenew
            ? "Auto renewal enabled"
            : "Auto renewal disabled"}
        </p>

      </td>

      {/* Period */}

      <td className="px-5 py-4">

        <p className="text-xs text-zinc-300">
          {formatDate(
            subscription.startDate
          )}
        </p>

        <p className="mt-0.5 text-[10px] text-zinc-600">
          →{" "}
          {formatDate(
            subscription.endDate
          )}
        </p>

      </td>

      {/* Price */}

      <td className="px-5 py-4">

        <p className="text-xs font-bold text-white">
          {formatCurrency(
            subscription.price,
            subscription.currency
          )}
        </p>

      </td>

      {/* Payment */}

      <td className="px-5 py-4">
        <PaymentBadge
          status={
            subscription.paymentStatus
          }
        />
      </td>

      {/* Status */}

      <td className="px-5 py-4">
        <StatusBadge
          status={subscription.status}
        />
      </td>

      {/* Action */}

      <td className="px-5 py-4 text-right">

      {/* Action */}


  <button
    onClick={() =>
      navigate(
        `/dashboard/subscriptions/${subscription._id}`
      )
    }
    className="inline-flex items-center gap-2 rounded-lg border border-white/[0.06] bg-[#15171c] px-3 py-2 text-xs font-semibold text-zinc-400 transition hover:border-[#ff6500]/30 hover:bg-[#ff6500]/10 hover:text-[#ff6500]"
  >
    View Details
    <ChevronRight size={14} />
  </button>
</td>

      

    </tr>
  );
};

/* -----------------------------------------
   Components
----------------------------------------- */

const StatCard = ({
  icon: Icon,
  label,
  value,
  accent,
}) => (
  <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5">

    <div className="flex items-center justify-between">

      <div>

        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
          {label}
        </p>

        <p
          className={`mt-2 text-xl font-black ${
            accent
              ? "text-[#ff6500]"
              : "text-white"
          }`}
        >
          {value}
        </p>

      </div>

      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.03] text-zinc-500">
        <Icon size={17} />
      </div>

    </div>

  </div>
);

const StatusBadge = ({
  status,
}) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-bold uppercase ${
      status === "active"
        ? "bg-emerald-500/10 text-emerald-400"
        : status === "expired"
        ? "bg-red-500/10 text-red-400"
        : status === "cancelled"
        ? "bg-zinc-500/10 text-zinc-400"
        : "bg-yellow-500/10 text-yellow-400"
    }`}
  >
    {formatStatus(status)}
  </span>
);

const PaymentBadge = ({
  status,
}) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-bold uppercase ${
      status === "paid"
        ? "bg-emerald-500/10 text-emerald-400"
        : status === "refunded"
        ? "bg-purple-500/10 text-purple-400"
        : status === "failed"
        ? "bg-red-500/10 text-red-400"
        : "bg-yellow-500/10 text-yellow-400"
    }`}
  >
    {formatStatus(status || "pending")}
  </span>
);

/* -----------------------------------------
   Helpers
----------------------------------------- */

const formatStatus = (value = "") =>
  value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  ).format(parsed);
};

const formatCurrency = (
  amount,
  currency = "ETB"
) => {
  if (
    amount === null ||
    amount === undefined
  ) {
    return "—";
  }

  return `${Number(amount).toLocaleString(
    "en-US"
  )} ${currency}`;
};

export default Subscriptions;