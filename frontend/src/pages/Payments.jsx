
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  RefreshCw,
  CreditCard,
  CheckCircle2,
  Clock3,
  RotateCcw,
  Loader2,
  AlertCircle,
  Filter,
  ChevronRight,
  UserRound,
} from "lucide-react";

import { getPayments } from "../api/paymentApi";


// -----------------------------------------
// Payments
// -----------------------------------------

const Payments = () => {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [method, setMethod] = useState("all");
  const [status, setStatus] = useState("all");

  // -----------------------------------------
  // Load payments
  // -----------------------------------------

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getPayments();

      console.log(
        "PAYMENTS RESPONSE:",
        response
      );

      const data =
        response?.data?.payments ||
        response?.payments ||
        [];

      setPayments(
        Array.isArray(data)
          ? data
          : []
      );
    } catch (err) {
      console.error(
        "PAYMENTS ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load payments."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // -----------------------------------------
  // Filter payments
  // -----------------------------------------

  const filteredPayments = useMemo(() => {
    const searchValue =
      search
        .toLowerCase()
        .trim();

    return payments.filter(
      (payment) => {
        const member =
          payment.member || {};

        const user =
          member.user || {};

        const memberName =
          `${user.firstName || ""} ${
            user.lastName || ""
          }`
            .toLowerCase()
            .trim();

        const memberNumber =
          (
            member.memberNumber || ""
          ).toLowerCase();

        const reference =
          (
            payment.reference || ""
          ).toLowerCase();

        const matchesSearch =
          !searchValue ||
          memberName.includes(
            searchValue
          ) ||
          memberNumber.includes(
            searchValue
          ) ||
          reference.includes(
            searchValue
          );

        const matchesMethod =
          method === "all" ||
          payment.method === method;

        const matchesStatus =
          status === "all" ||
          payment.status === status;

        return (
          matchesSearch &&
          matchesMethod &&
          matchesStatus
        );
      }
    );
  }, [
    payments,
    search,
    method,
    status,
  ]);

  // -----------------------------------------
  // Statistics
  // -----------------------------------------

  const stats = useMemo(() => {
    const completed =
      payments.filter(
        (payment) =>
          payment.status ===
          "completed"
      );

    const pending =
      payments.filter(
        (payment) =>
          payment.status ===
          "pending"
      );

    const refunded =
      payments.filter(
        (payment) =>
          payment.status ===
          "refunded"
      );

    const totalCompleted =
      completed.reduce(
        (total, payment) =>
          total +
          Number(
            payment.amount || 0
          ),
        0
      );

    const totalRefunded =
      refunded.reduce(
        (total, payment) =>
          total +
          Number(
            payment.refundAmount ||
              payment.amount ||
              0
          ),
        0
      );

    return {
      total: payments.length,
      completed: completed.length,
      pending: pending.length,
      refunded: refunded.length,
      totalCompleted,
      totalRefunded,
    };
  }, [payments]);

  // -----------------------------------------
  // Render
  // -----------------------------------------

  return (
    <div className="space-y-6">

      {/* ---------------------------------
          Header
      --------------------------------- */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div>

          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff6500]">
            Finance
          </p>

          <h1 className="mt-1 text-2xl font-black tracking-tight text-white">
            Payments
          </h1>

          <p className="mt-1 text-xs text-zinc-500">
            Manage membership payments,
            transactions and refunds.
          </p>

        </div>

        <button
          onClick={() =>
            loadPayments(true)
          }
          disabled={refreshing}
          className="flex h-10 items-center justify-center gap-2 rounded-lg border border-white/[0.06] bg-[#1d2027] px-4 text-xs font-semibold text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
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

      </div>


      {/* ---------------------------------
          Stats
      --------------------------------- */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

        <StatCard
          icon={CreditCard}
          label="Total Payments"
          value={stats.total}
        />

        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={stats.completed}
          accent
        />

        <StatCard
          icon={Clock3}
          label="Pending"
          value={stats.pending}
        />

        <StatCard
          icon={RotateCcw}
          label="Refunded"
          value={stats.refunded}
        />

        <StatCard
          icon={CreditCard}
          label="Collected"
          value={formatCurrency(
            stats.totalCompleted
          )}
          accent
        />

      </div>


      {/* ---------------------------------
          Filters
      --------------------------------- */}

      <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-4">

        <div className="flex flex-col gap-3 xl:flex-row">

          {/* Search */}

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
              placeholder="Search member, member number or reference..."
              className="h-10 w-full rounded-lg border border-white/[0.06] bg-[#15171c] pl-10 pr-4 text-xs text-white outline-none placeholder:text-zinc-700 focus:border-[#ff6500]/40"
            />

          </div>


          {/* Filters */}

          <div className="flex items-center gap-2">

            <Filter
              size={15}
              className="text-zinc-600"
            />

            <select
              value={method}
              onChange={(event) =>
                setMethod(
                  event.target.value
                )
              }
              className="h-10 rounded-lg border border-white/[0.06] bg-[#15171c] px-3 text-xs text-zinc-400 outline-none"
            >

              <option value="all">
                All Methods
              </option>

              <option value="cash">
                Cash
              </option>

              <option value="bank_transfer">
                Bank Transfer
              </option>

              <option value="telebirr">
                Telebirr
              </option>

              <option value="cbe_birr">
                CBE Birr
              </option>

              <option value="card">
                Card
              </option>

              <option value="other">
                Other
              </option>

            </select>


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

              <option value="completed">
                Completed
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

              <option value="cancelled">
                Cancelled
              </option>

            </select>

          </div>

        </div>

      </div>


      {/* ---------------------------------
          Error
      --------------------------------- */}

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
              loadPayments()
            }
            className="text-xs font-bold text-red-400 hover:text-red-300"
          >
            Try Again
          </button>

        </div>

      )}


      {/* ---------------------------------
          Table
      --------------------------------- */}

      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1d2027]">

        <div className="overflow-x-auto">

          <table className="w-full min-w-[1050px]">

            <thead>

              <tr className="border-b border-white/[0.06]">

                <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Member
                </th>

                <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Subscription
                </th>

                <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Amount
                </th>

                <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Method
                </th>

                <th className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Payment Date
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
                      Loading payments...
                    </p>

                  </td>

                </tr>

              ) : filteredPayments.length === 0 ? (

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
                      No payments found
                    </p>

                    <p className="mt-1 text-xs text-zinc-700">
                      Try changing your filters.
                    </p>

                  </td>

                </tr>

              ) : (

                filteredPayments.map(
                  (payment) => (
                    <PaymentRow
                      key={
                        payment._id
                      }
                      payment={
                        payment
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


// -----------------------------------------
// Payment Row
// -----------------------------------------

const PaymentRow = ({
  payment,
  navigate,
}) => {

  const member =
    payment.member || {};

  const user =
    member.user || {};

  const subscription =
    payment.subscription || {};

  const name =
    `${user.firstName || "Unknown"} ${
      user.lastName || ""
    }`.trim();

  const initials =
    `${user.firstName?.[0] || "M"}${
      user.lastName?.[0] || ""
    }`;


  return (

    <tr className="border-b border-white/[0.04] transition hover:bg-white/[0.02]">

      {/* Member */}

      <td className="px-5 py-4">

        <button
          onClick={() => {

            if (member._id) {
              navigate(
                `/dashboard/members/${member._id}`
              );
            }

          }}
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


      {/* Subscription */}

      <td className="px-5 py-4">

        <button
          onClick={() => {

            if (
              subscription._id
            ) {
              navigate(
                `/dashboard/subscriptions/${subscription._id}`
              );
            }

          }}
          className="text-left"
        >

          <p className="text-xs font-semibold text-zinc-300 hover:text-[#ff6500]">
            {subscription.plan?.name ||
              subscription.plan?.title ||
              "Membership Plan"}
          </p>

          <p className="mt-0.5 text-[10px] text-zinc-600">
            {subscription._id
              ? "View subscription"
              : "No subscription"}
          </p>

        </button>

      </td>


      {/* Amount */}

      <td className="px-5 py-4">

        <p className="text-xs font-black text-white">
          {formatCurrency(
            payment.amount,
            payment.currency
          )}
        </p>

        {payment.refundAmount >
          0 && (

          <p className="mt-0.5 text-[10px] text-red-400">
            Refunded:{" "}
            {formatCurrency(
              payment.refundAmount,
              payment.currency
            )}
          </p>

        )}

      </td>


      {/* Method */}

      <td className="px-5 py-4">

        <MethodBadge
          method={
            payment.method
          }
        />

      </td>


      {/* Date */}

      <td className="px-5 py-4">

        <p className="text-xs text-zinc-300">
          {formatDate(
            payment.paymentDate
          )}
        </p>

        {payment.reference && (

          <p className="mt-0.5 max-w-[150px] truncate text-[10px] text-zinc-600">
            Ref:{" "}
            {payment.reference}
          </p>

        )}

      </td>


      {/* Status */}

      <td className="px-5 py-4">

        <PaymentStatusBadge
          status={
            payment.status
          }
        />

      </td>


      {/* View Details */}

 <td className="px-5 py-4">
  <div className="flex justify-end">
    <button
      onClick={() =>
        navigate(
          `/dashboard/payments/${payment._id}`
        )
      }
      className="flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-zinc-500 transition hover:bg-white/5 hover:text-white"
      title="View payment details"
    >
      View
      <ChevronRight size={16} />
    </button>
  </div>
</td>
    </tr>
  );
};


// -----------------------------------------
// Stat Card
// -----------------------------------------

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


// -----------------------------------------
// Payment Status Badge
// -----------------------------------------

const PaymentStatusBadge = ({
  status,
}) => {

  const styles = {
    completed:
      "bg-emerald-500/10 text-emerald-400",

    pending:
      "bg-yellow-500/10 text-yellow-400",

    failed:
      "bg-red-500/10 text-red-400",

    refunded:
      "bg-purple-500/10 text-purple-400",

    cancelled:
      "bg-zinc-500/10 text-zinc-400",
  };

  return (

    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-bold uppercase ${
        styles[status] ||
        "bg-zinc-500/10 text-zinc-400"
      }`}
    >
      {formatStatus(
        status || "pending"
      )}
    </span>
  );
};


// -----------------------------------------
// Payment Method Badge
// -----------------------------------------

const MethodBadge = ({
  method,
}) => {

  const styles = {
    cash:
      "bg-emerald-500/10 text-emerald-400",

    bank_transfer:
      "bg-blue-500/10 text-blue-400",

    telebirr:
      "bg-orange-500/10 text-orange-400",

    cbe_birr:
      "bg-cyan-500/10 text-cyan-400",

    card:
      "bg-purple-500/10 text-purple-400",

    other:
      "bg-zinc-500/10 text-zinc-400",
  };

  return (

    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-bold uppercase ${
        styles[method] ||
        "bg-zinc-500/10 text-zinc-400"
      }`}
    >
      {formatStatus(
        method || "other"
      )}
    </span>
  );
};


// -----------------------------------------
// Helpers
// -----------------------------------------

const formatStatus = (
  value = ""
) =>
  value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );


const formatDate = (date) => {

  if (!date) return "—";

  const parsed =
    new Date(date);

  if (
    Number.isNaN(
      parsed.getTime()
    )
  ) {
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

  return `${Number(
    amount
  ).toLocaleString(
    "en-US"
  )} ${currency}`;
};


export default Payments;

