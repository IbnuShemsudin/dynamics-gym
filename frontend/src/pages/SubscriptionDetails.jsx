import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  CreditCard,
  FileText,
  Loader2,
  RefreshCw,
  UserRound,
  X,
  AlertTriangle,
  Ban,
} from "lucide-react";

import {
  getSubscription,
  updateSubscription,
  cancelSubscription,
} from "../api/subscriptionApi";


const SubscriptionDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [subscription, setSubscription] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [actionLoading, setActionLoading] =
    useState(false);

  const [showCancelModal, setShowCancelModal] =
    useState(false);

  const [cancelReason, setCancelReason] =
    useState("");

  const [showRenewModal, setShowRenewModal] =
    useState(false);

  const [renewAuto, setRenewAuto] =
    useState(false);

  const [renewNotes, setRenewNotes] =
    useState("");

  // -----------------------------------------
  // Load subscription
  // -----------------------------------------

  useEffect(() => {
    loadSubscription();
  }, [id]);

  const loadSubscription = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await getSubscription(id);

      console.log(
        "SUBSCRIPTION DETAILS:",
        response
      );

      const data =
        response?.data?.subscription;

      if (!data) {
        throw new Error(
          "Subscription not found."
        );
      }

      setSubscription(data);

      setRenewAuto(
        Boolean(data.autoRenew)
      );

      setRenewNotes(
        data.notes || ""
      );

    } catch (err) {
      console.error(
        "LOAD SUBSCRIPTION ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err.message ||
          "Unable to load subscription."
      );
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------
  // Update auto renew
  // -----------------------------------------

  const handleAutoRenew = async () => {
    try {
      setActionLoading(true);
      setError("");

      const response =
        await updateSubscription(
          id,
          {
            autoRenew:
              !subscription.autoRenew,
          }
        );

      setSubscription(
        response?.data?.subscription ||
          subscription
      );

    } catch (err) {
      console.error(
        "AUTO RENEW ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to update auto renewal."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // -----------------------------------------
  // Renew subscription
  // -----------------------------------------

  const handleRenew = async () => {
    try {
      setActionLoading(true);
      setError("");

      /*
       * Your current backend update endpoint
       * does not create a new subscription period.
       *
       * We therefore renew the current subscription
       * by changing its status back to active and
       * updating auto-renew/notes.
       */

      const response =
        await updateSubscription(
          id,
          {
            status: "active",
            autoRenew: renewAuto,
            notes: renewNotes,
          }
        );

      setSubscription(
        response?.data?.subscription ||
          subscription
      );

      setShowRenewModal(false);

    } catch (err) {
      console.error(
        "RENEW ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to renew subscription."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // -----------------------------------------
  // Cancel subscription
  // -----------------------------------------

  const handleCancel = async () => {
    try {
      setActionLoading(true);
      setError("");

      const response =
        await cancelSubscription(
          id,
          cancelReason
        );

      setSubscription(
        response?.data?.subscription ||
          subscription
      );

      setShowCancelModal(false);
      setCancelReason("");

    } catch (err) {
      console.error(
        "CANCEL ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to cancel subscription."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // -----------------------------------------
  // Loading
  // -----------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">

        <div className="text-center">

          <Loader2
            size={28}
            className="mx-auto animate-spin text-[#ff6500]"
          />

          <p className="mt-3 text-xs text-zinc-600">
            Loading subscription...
          </p>

        </div>

      </div>
    );
  }

  // -----------------------------------------
  // Error
  // -----------------------------------------

  if (error && !subscription) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
          <AlertTriangle size={22} />
        </div>

        <h2 className="mt-4 text-lg font-bold text-white">
          Unable to load subscription
        </h2>

        <p className="mt-2 text-xs text-zinc-500">
          {error}
        </p>

        <button
          onClick={() =>
            navigate(
              "/dashboard/subscriptions"
            )
          }
          className="mt-6 rounded-xl bg-[#ff6500] px-5 py-3 text-xs font-bold text-white"
        >
          Back to Subscriptions
        </button>

      </div>
    );
  }

  if (!subscription) {
    return null;
  }

  const member =
    subscription.member || {};

  const user =
    member.user || {};

  const plan =
    subscription.plan || {};

  const status =
    subscription.status;

  const isCancelled =
    status === "cancelled";

  const isActive =
    status === "active";

  const isExpired =
    status === "expired";

  const isPending =
    status === "pending";

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* ---------------------------------
          Header
      --------------------------------- */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-4">

          <button
            onClick={() =>
              navigate(
                "/dashboard/subscriptions"
              )
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.06] bg-[#1d2027] text-zinc-500 transition hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft size={18} />
          </button>

          <div>

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff6500]">
              Subscription
            </p>

            <h1 className="mt-1 text-2xl font-black text-white">
              Subscription Details
            </h1>

          </div>

        </div>

        <StatusBadge status={status} />

      </div>

      {/* Error */}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/10 bg-red-500/5 px-4 py-3">

          <AlertTriangle
            size={16}
            className="text-red-400"
          />

          <p className="text-xs text-red-400">
            {error}
          </p>

        </div>
      )}

      {/* ---------------------------------
          Main grid
      --------------------------------- */}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">

        {/* LEFT */}

        <div className="space-y-6">

          {/* Member Card */}

          <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

            <SectionHeader
              icon={UserRound}
              title="Member"
              subtitle="Subscription owner"
            />

            <div className="mt-6 flex items-center gap-4">

              {member.profileImage ||
              user.profileImage ? (
                <img
                  src={
                    member.profileImage ||
                    user.profileImage
                  }
                  alt={`${user.firstName || ""} ${
                    user.lastName || ""
                  }`}
                  className="h-16 w-16 rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ff6500]/10 text-lg font-black text-[#ff6500]">
                  {user.firstName?.[0] ||
                    "M"}
                  {user.lastName?.[0] ||
                    ""}
                </div>
              )}

              <div className="min-w-0">

                <h2 className="text-lg font-black text-white">
                  {user.firstName}{" "}
                  {user.lastName}
                </h2>

                <p className="mt-1 text-xs text-zinc-500">
                  {member.memberNumber}
                </p>

                {user.email && (
                  <p className="mt-1 text-[11px] text-zinc-600">
                    {user.email}
                  </p>
                )}

              </div>

            </div>

          </div>

          {/* Plan Card */}

          <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

            <SectionHeader
              icon={CreditCard}
              title="Membership Plan"
              subtitle="Current subscription plan"
            />

            <div className="mt-6 rounded-xl border border-[#ff6500]/10 bg-[#ff6500]/5 p-5">

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>

                  <p className="text-lg font-black text-white">
                    {plan.name ||
                      "Membership Plan"}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {plan.description ||
                      "Gym membership"}
                  </p>

                </div>

                <div className="sm:text-right">

                  <p className="text-2xl font-black text-[#ff6500]">
                    {Number(
                      subscription.price || 0
                    ).toLocaleString()}
                  </p>

                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    {subscription.currency ||
                      "ETB"}
                  </p>

                </div>

              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">

                <InfoBox
                  label="Duration"
                  value={
                    plan.duration
                      ? `${plan.duration} ${plan.durationUnit}${plan.duration > 1 ? "s" : ""}`
                      : "—"
                  }
                />

                <InfoBox
                  label="Payment"
                  value={
                    subscription.paymentStatus ||
                    "pending"
                  }
                />

                <InfoBox
                  label="Auto Renew"
                  value={
                    subscription.autoRenew
                      ? "Enabled"
                      : "Disabled"
                  }
                />

              </div>

            </div>

          </div>

          {/* Dates */}

          <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

            <SectionHeader
              icon={CalendarDays}
              title="Subscription Period"
              subtitle="Membership validity"
            />

            <div className="mt-6 grid gap-4 md:grid-cols-2">

              <DateCard
                label="Start Date"
                value={
                  subscription.startDate
                }
              />

              <DateCard
                label="End Date"
                value={
                  subscription.endDate
                }
              />

            </div>

          </div>

          {/* Notes */}

          {subscription.notes && (
            <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

              <SectionHeader
                icon={FileText}
                title="Notes"
                subtitle="Internal subscription notes"
              />

              <p className="mt-5 rounded-xl bg-[#15171c] p-4 text-xs leading-6 text-zinc-400">
                {subscription.notes}
              </p>

            </div>
          )}

          {/* Cancellation */}

          {isCancelled && (
            <div className="rounded-2xl border border-red-500/10 bg-red-500/5 p-6">

              <div className="flex items-start gap-3">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-400">
                  <Ban size={17} />
                </div>

                <div>

                  <p className="text-sm font-bold text-red-400">
                    Subscription Cancelled
                  </p>

                  <p className="mt-1 text-xs leading-5 text-zinc-500">
                    {subscription.cancellationReason ||
                      "This subscription has been cancelled."}
                  </p>

                  {subscription.cancelledAt && (
                    <p className="mt-2 text-[10px] text-zinc-600">
                      Cancelled{" "}
                      {formatDate(
                        subscription.cancelledAt
                      )}
                    </p>
                  )}

                </div>

              </div>

            </div>
          )}

        </div>

        {/* RIGHT */}

        <div className="lg:sticky lg:top-6 lg:h-fit">

          <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5">

            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff6500]">
              Actions
            </p>

            <h2 className="mt-1 text-lg font-black text-white">
              Manage Subscription
            </h2>

            <div className="mt-5 space-y-2">

              {/* Renew */}

              {(isExpired ||
                isCancelled ||
                isPending) && (
                <ActionButton
                  icon={RefreshCw}
                  label="Renew Subscription"
                  onClick={() =>
                    setShowRenewModal(
                      true
                    )
                  }
                />
              )}

              {/* Auto renew */}

              {!isCancelled && (
                <button
                  disabled={
                    actionLoading
                  }
                  onClick={
                    handleAutoRenew
                  }
                  className="flex w-full items-center justify-between rounded-xl border border-white/[0.06] bg-[#15171c] px-4 py-3 transition hover:bg-white/[0.04] disabled:opacity-50"
                >

                  <div className="flex items-center gap-3">

                    <RefreshCw
                      size={16}
                      className={
                        subscription.autoRenew
                          ? "text-[#ff6500]"
                          : "text-zinc-600"
                      }
                    />

                    <div className="text-left">

                      <p className="text-xs font-semibold text-white">
                        Auto Renewal
                      </p>

                      <p className="text-[10px] text-zinc-600">
                        {subscription.autoRenew
                          ? "Enabled"
                          : "Disabled"}
                      </p>

                    </div>

                  </div>

                  <Toggle
                    enabled={
                      subscription.autoRenew
                    }
                  />

                </button>
              )}

              {/* Cancel */}

              {!isCancelled && (
                <button
                  disabled={
                    actionLoading
                  }
                  onClick={() =>
                    setShowCancelModal(
                      true
                    )
                  }
                  className="flex w-full items-center gap-3 rounded-xl border border-red-500/10 bg-red-500/5 px-4 py-3 text-left transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  <X
                    size={16}
                    className="text-red-400"
                  />

                  <div>

                    <p className="text-xs font-semibold text-red-400">
                      Cancel Subscription
                    </p>

                    <p className="mt-0.5 text-[10px] text-zinc-600">
                      End this membership
                    </p>

                  </div>

                </button>
              )}

            </div>

            {/* Status */}

            <div className="mt-6 border-t border-white/[0.06] pt-5">

              <p className="text-[10px] uppercase tracking-wider text-zinc-600">
                Current Status
              </p>

              <div className="mt-3 flex items-center gap-2">
                <StatusDot status={status} />

                <span className="text-sm font-bold capitalize text-white">
                  {status}
                </span>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* Cancel Modal */}

      {showCancelModal && (
        <Modal
          title="Cancel Subscription"
          description="Are you sure you want to cancel this subscription?"
          icon={X}
          danger
          onClose={() =>
            setShowCancelModal(false)
          }
        >

          <textarea
            value={cancelReason}
            onChange={(event) =>
              setCancelReason(
                event.target.value
              )
            }
            rows={4}
            placeholder="Cancellation reason..."
            className="w-full resize-none rounded-xl border border-white/[0.06] bg-[#15171c] p-4 text-sm text-white outline-none placeholder:text-zinc-700 focus:border-red-500/30"
          />

          <div className="mt-4 flex gap-2">

            <button
              type="button"
              onClick={() =>
                setShowCancelModal(false)
              }
              className="flex-1 rounded-xl border border-white/[0.06] px-4 py-3 text-xs font-bold text-zinc-400 hover:text-white"
            >
              Keep Subscription
            </button>

            <button
              type="button"
              disabled={actionLoading}
              onClick={handleCancel}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-3 text-xs font-bold text-white disabled:opacity-50"
            >

              {actionLoading ? (
                <Loader2
                  size={15}
                  className="animate-spin"
                />
              ) : (
                <X size={15} />
              )}

              Cancel Subscription

            </button>

          </div>

        </Modal>
      )}

      {/* Renew Modal */}

      {showRenewModal && (
        <Modal
          title="Renew Subscription"
          description="Reactivate this membership subscription."
          icon={RefreshCw}
          onClose={() =>
            setShowRenewModal(false)
          }
        >

          <div className="rounded-xl border border-[#ff6500]/10 bg-[#ff6500]/5 p-4">

            <p className="text-xs font-semibold text-white">
              {plan.name ||
                "Membership Plan"}
            </p>

            <p className="mt-1 text-[11px] text-zinc-500">
              Current price:{" "}
              {Number(
                subscription.price || 0
              ).toLocaleString()}{" "}
              {subscription.currency ||
                "ETB"}
            </p>

          </div>

          <button
            type="button"
            onClick={() =>
              setRenewAuto(
                !renewAuto
              )
            }
            className="mt-4 flex w-full items-center justify-between rounded-xl border border-white/[0.06] bg-[#15171c] p-4"
          >

            <div className="flex items-center gap-3">

              <RefreshCw
                size={16}
                className="text-[#ff6500]"
              />

              <div className="text-left">

                <p className="text-xs font-semibold text-white">
                  Auto Renewal
                </p>

                <p className="text-[10px] text-zinc-600">
                  Automatically renew later
                </p>

              </div>

            </div>

            <Toggle
              enabled={renewAuto}
            />

          </button>

          <textarea
            value={renewNotes}
            onChange={(event) =>
              setRenewNotes(
                event.target.value
              )
            }
            rows={3}
            placeholder="Renewal notes..."
            className="mt-4 w-full resize-none rounded-xl border border-white/[0.06] bg-[#15171c] p-4 text-sm text-white outline-none placeholder:text-zinc-700 focus:border-[#ff6500]/30"
          />

          <div className="mt-4 flex gap-2">

            <button
              type="button"
              onClick={() =>
                setShowRenewModal(
                  false
                )
              }
              className="flex-1 rounded-xl border border-white/[0.06] px-4 py-3 text-xs font-bold text-zinc-400 hover:text-white"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={actionLoading}
              onClick={handleRenew}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#ff6500] px-4 py-3 text-xs font-bold text-white disabled:opacity-50"
            >

              {actionLoading ? (
                <Loader2
                  size={15}
                  className="animate-spin"
                />
              ) : (
                <RefreshCw size={15} />
              )}

              Renew

            </button>

          </div>

        </Modal>
      )}

    </div>
  );
};


// -----------------------------------------
// Components
// -----------------------------------------

const SectionHeader = ({
  icon: Icon,
  title,
  subtitle,
}) => (
  <div className="flex items-center gap-3">

    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ff6500]/10 text-[#ff6500]">
      <Icon size={17} />
    </div>

    <div>

      <h2 className="text-sm font-bold text-white">
        {title}
      </h2>

      <p className="mt-0.5 text-[10px] text-zinc-600">
        {subtitle}
      </p>

    </div>

  </div>
);


const InfoBox = ({
  label,
  value,
}) => (
  <div className="rounded-lg bg-[#15171c] p-3">

    <p className="text-[9px] uppercase tracking-wider text-zinc-600">
      {label}
    </p>

    <p className="mt-1 text-xs font-bold capitalize text-zinc-300">
      {value}
    </p>

  </div>
);


const DateCard = ({
  label,
  value,
}) => (
  <div className="rounded-xl border border-white/[0.05] bg-[#15171c] p-4">

    <div className="flex items-center gap-2">

      <Clock
        size={14}
        className="text-[#ff6500]"
      />

      <p className="text-[10px] uppercase tracking-wider text-zinc-600">
        {label}
      </p>

    </div>

    <p className="mt-3 text-sm font-bold text-white">
      {formatDate(value)}
    </p>

  </div>
);


const StatusBadge = ({
  status,
}) => {

  const styles = {
    active:
      "bg-emerald-500/10 text-emerald-400",
    pending:
      "bg-yellow-500/10 text-yellow-400",
    expired:
      "bg-zinc-500/10 text-zinc-400",
    cancelled:
      "bg-red-500/10 text-red-400",
    suspended:
      "bg-orange-500/10 text-orange-400",
  };

  return (
    <span
      className={`rounded-lg px-3 py-2 text-[10px] font-bold uppercase tracking-wider ${
        styles[status] ||
        "bg-zinc-500/10 text-zinc-400"
      }`}
    >
      {status}
    </span>
  );
};


const StatusDot = ({
  status,
}) => {

  const styles = {
    active: "bg-emerald-400",
    pending: "bg-yellow-400",
    expired: "bg-zinc-400",
    cancelled: "bg-red-400",
    suspended: "bg-orange-400",
  };

  return (
    <span
      className={`h-2 w-2 rounded-full ${
        styles[status] ||
        "bg-zinc-400"
      }`}
    />
  );
};


const Toggle = ({
  enabled,
}) => (
  <div
    className={`h-5 w-9 rounded-full p-0.5 transition ${
      enabled
        ? "bg-[#ff6500]"
        : "bg-zinc-700"
    }`}
  >

    <div
      className={`h-4 w-4 rounded-full bg-white transition ${
        enabled
          ? "translate-x-4"
          : ""
      }`}
    />

  </div>
);


const ActionButton = ({
  icon: Icon,
  label,
  onClick,
}) => (
  <button
    onClick={onClick}
    className="flex w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-[#15171c] px-4 py-3 text-left transition hover:bg-white/[0.04]"
  >

    <Icon
      size={16}
      className="text-[#ff6500]"
    />

    <span className="text-xs font-semibold text-white">
      {label}
    </span>

  </button>
);


const Modal = ({
  title,
  description,
  icon: Icon,
  danger = false,
  onClose,
  children,
}) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1d2027] shadow-2xl">

      <div className="flex items-start justify-between border-b border-white/[0.06] p-5">

        <div className="flex items-center gap-3">

          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              danger
                ? "bg-red-500/10 text-red-400"
                : "bg-[#ff6500]/10 text-[#ff6500]"
            }`}
          >
            <Icon size={18} />
          </div>

          <div>

            <h3 className="text-sm font-bold text-white">
              {title}
            </h3>

            <p className="mt-1 text-[10px] text-zinc-600">
              {description}
            </p>

          </div>

        </div>

        <button
          onClick={onClose}
          className="text-zinc-600 hover:text-white"
        >
          <X size={18} />
        </button>

      </div>

      <div className="p-5">
        {children}
      </div>

    </div>

  </div>
);


// -----------------------------------------
// Helpers
// -----------------------------------------

const formatDate = (
  date
) => {
  if (!date) return "—";

  return new Date(
    date
  ).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );
};


export default SubscriptionDetails;