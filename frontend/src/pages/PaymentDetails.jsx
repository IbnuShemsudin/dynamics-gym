
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  AlertTriangle,
  Ban,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  FileText,
  Loader2,
  Receipt,
  RefreshCw,
  UserRound,
  X,
} from "lucide-react";

import {
  approvePayment,
  getPayment,
  rejectPayment,
  refundPayment,
} from "../api/paymentApi";

const PaymentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const [showRefundModal, setShowRefundModal] =
    useState(false);

  const [showRejectModal, setShowRejectModal] =
    useState(false);

  const [rejectReason, setRejectReason] =
    useState("");

  const [refundReason, setRefundReason] =
    useState("");

  // -----------------------------------------
  // Load payment
  // -----------------------------------------

  useEffect(() => {
    loadPayment();
  }, [id]);

  const loadPayment = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPayment(id);

      console.log(
        "PAYMENT DETAILS:",
        response
      );

      const data =
        response?.data?.payment;

      if (!data) {
        throw new Error(
          "Payment not found."
        );
      }

      setPayment(data);
    } catch (err) {
      console.error(
        "LOAD PAYMENT ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load payment."
      );
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------
  // Refund payment
  // -----------------------------------------

  const handleRefund = async () => {
    try {
      setActionLoading(true);
      setError("");

      const response =
        await refundPayment(
          id,
          refundReason
        );

      console.log(
        "REFUND RESPONSE:",
        response
      );

      const refundedPayment =
        response?.data?.payment;

      if (refundedPayment) {
        setPayment(
          refundedPayment
        );
      } else {
        await loadPayment();
      }

      setShowRefundModal(false);
      setRefundReason("");
    } catch (err) {
      console.error(
        "REFUND ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to refund payment."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      setActionLoading(true);
      setError("");

      const response = await approvePayment(id);
      const approvedPayment = response?.data?.payment;

      const adminNotification =
        response?.data?.adminNotification;

      if (adminNotification) {
        window.dispatchEvent(
          new CustomEvent(
            "dynamics-admin-notification",
            {
              detail: adminNotification,
            }
          )
        );
      }

      if (approvedPayment) {
        setPayment(approvedPayment);
      } else {
        await loadPayment();
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to approve payment."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    try {
      setActionLoading(true);
      setError("");

      const response = await rejectPayment(
        id,
        rejectReason
      );

      const rejectedPayment = response?.data?.payment;
      const adminNotification =
        response?.data?.adminNotification;

      if (adminNotification) {
        window.dispatchEvent(
          new CustomEvent(
            "dynamics-admin-notification",
            {
              detail: adminNotification,
            }
          )
        );
      }

      if (rejectedPayment) {
        setPayment(rejectedPayment);
      } else {
        await loadPayment();
      }

      setShowRejectModal(false);
      setRejectReason("");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to reject payment."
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
            Loading payment...
          </p>
        </div>
      </div>
    );
  }

  // -----------------------------------------
  // Error
  // -----------------------------------------

  if (error && !payment) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
          <AlertTriangle size={22} />
        </div>

        <h2 className="mt-4 text-lg font-bold text-white">
          Unable to load payment
        </h2>

        <p className="mt-2 text-xs text-zinc-500">
          {error}
        </p>

        <button
          onClick={() =>
            navigate(
              "/dashboard/payments"
            )
          }
          className="mt-6 rounded-xl bg-[#ff6500] px-5 py-3 text-xs font-bold text-white"
        >
          Back to Payments
        </button>

      </div>
    );
  }

  if (!payment) {
    return null;
  }

  const member =
    payment.member || {};

  const user =
    member.user || {};

  const subscription =
    payment.subscription || {};

  const plan =
    subscription.plan || {};

  const receivedBy =
    payment.receivedBy || {};

  const isRefunded =
    payment.status === "refunded";

  const isCompleted =
    payment.status === "completed";

  const memberName =
    `${user.firstName || ""} ${
      user.lastName || ""
    }`.trim() || "Unknown Member";

  const receivedByName =
    `${receivedBy.firstName || ""} ${
      receivedBy.lastName || ""
    }`.trim() || "System";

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
                "/dashboard/payments"
              )
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.06] bg-[#1d2027] text-zinc-500 transition hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff6500]">
              Payment
            </p>

            <h1 className="mt-1 text-2xl font-black text-white">
              Payment Details
            </h1>

            <p className="mt-1 text-xs text-zinc-600">
              {payment.reference
                ? `Reference: ${payment.reference}`
                : "Payment transaction"}
            </p>
          </div>

        </div>

        <PaymentStatusBadge
          status={payment.status}
        />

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
          Main Grid
      --------------------------------- */}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">

        {/* LEFT */}

        <div className="space-y-6">

          {/* Payment Summary */}

          <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

            <SectionHeader
              icon={Receipt}
              title="Payment Information"
              subtitle="Transaction details"
            />

            <div className="mt-6 grid gap-4 sm:grid-cols-2">

              <InfoCard
                label="Amount"
                value={formatCurrency(
                  payment.amount,
                  payment.currency
                )}
                highlight
              />

              <InfoCard
                label="Payment Method"
                value={formatMethod(
                  payment.method
                )}
              />

              <InfoCard
                label="Payment Status"
                value={formatStatus(
                  payment.status
                )}
              />

              <InfoCard
                label="Payment Date"
                value={formatDate(
                  payment.paymentDate
                )}
              />

              <InfoCard
                label="Reference"
                value={
                  payment.reference ||
                  "No reference"
                }
              />

              <InfoCard
                label="Created"
                value={formatDate(
                  payment.createdAt
                )}
              />

            </div>

          </div>

          {/* Member */}

          <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

            <SectionHeader
              icon={UserRound}
              title="Member"
              subtitle="Payment owner"
            />

            <div className="mt-6 flex items-center justify-between gap-4">

              <div className="flex min-w-0 items-center gap-4">

                {member.profileImage ||
                user.profileImage ? (
                  <img
                    src={
                      member.profileImage ||
                      user.profileImage
                    }
                    alt={memberName}
                    className="h-14 w-14 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#ff6500]/10 text-sm font-black text-[#ff6500]">
                    {user.firstName?.[0] ||
                      "M"}
                    {user.lastName?.[0] ||
                      ""}
                  </div>
                )}

                <div className="min-w-0">

                  <p className="truncate text-sm font-bold text-white">
                    {memberName}
                  </p>

                  <p className="mt-1 text-[10px] text-zinc-600">
                    {member.memberNumber ||
                      "No member number"}
                  </p>

                  {user.email && (
                    <p className="mt-1 truncate text-[10px] text-zinc-600">
                      {user.email}
                    </p>
                  )}

                </div>

              </div>

              {member._id && (
                <button
                  onClick={() =>
                    navigate(
                      `/dashboard/members/${member._id}`
                    )
                  }
                  className="shrink-0 rounded-lg border border-white/[0.06] px-3 py-2 text-[10px] font-bold text-zinc-500 transition hover:bg-white/5 hover:text-white"
                >
                  View Member
                </button>
              )}

            </div>

          </div>

          {/* Subscription */}

          <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

            <SectionHeader
              icon={CreditCard}
              title="Subscription"
              subtitle="Membership associated with this payment"
            />

            <div className="mt-6 rounded-xl border border-[#ff6500]/10 bg-[#ff6500]/5 p-5">

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>

                  <p className="text-lg font-black text-white">
                    {plan.name ||
                      subscription.plan?.title ||
                      "Membership Plan"}
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    {subscription._id
                      ? `Subscription ID: ${subscription._id}`
                      : "Subscription information"}
                  </p>

                </div>

                <div className="sm:text-right">

                  <p className="text-xl font-black text-[#ff6500]">
                    {formatCurrency(
                      subscription.price,
                      subscription.currency
                    )}
                  </p>

                  <PaymentStatusBadge
                    status={
                      subscription.status
                    }
                  />

                </div>

              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">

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

              {subscription._id && (
                <button
                  onClick={() =>
                    navigate(
                      `/dashboard/subscriptions/${subscription._id}`
                    )
                  }
                  className="mt-4 w-full rounded-xl border border-white/[0.06] bg-[#15171c] px-4 py-3 text-xs font-bold text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
                >
                  View Subscription
                </button>
              )}

            </div>

          </div>

          {payment.proofImage && (
            <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">
              <SectionHeader
                icon={FileText}
                title="Payment Screenshot"
                subtitle="Proof submitted by member"
              />

              <div className="mt-5 overflow-hidden rounded-xl border border-white/[0.06] bg-[#15171c] p-3">
                <img
                  src={payment.proofImage}
                  alt="Payment proof"
                  className="max-h-[420px] w-full rounded-lg object-contain"
                />
              </div>
            </div>
          )}

          {/* Notes */}

          {payment.notes && (
            <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

              <SectionHeader
                icon={FileText}
                title="Notes"
                subtitle="Payment notes"
              />

              <p className="mt-5 rounded-xl bg-[#15171c] p-4 text-xs leading-6 text-zinc-400">
                {payment.notes}
              </p>

            </div>
          )}

          {/* Refund Information */}

          {isRefunded && (
            <div className="rounded-2xl border border-purple-500/10 bg-purple-500/5 p-6">

              <div className="flex items-start gap-3">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400">
                  <RefreshCw size={17} />
                </div>

                <div className="min-w-0">

                  <p className="text-sm font-bold text-purple-400">
                    Payment Refunded
                  </p>

                  <p className="mt-1 text-xs text-zinc-500">
                    Refund amount:{" "}
                    <span className="font-bold text-zinc-300">
                      {formatCurrency(
                        payment.refundAmount,
                        payment.currency
                      )}
                    </span>
                  </p>

                  {payment.refundReason && (
                    <p className="mt-2 text-xs leading-5 text-zinc-500">
                      {payment.refundReason}
                    </p>
                  )}

                  {payment.refundedAt && (
                    <p className="mt-2 text-[10px] text-zinc-600">
                      Refunded{" "}
                      {formatDate(
                        payment.refundedAt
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
              Manage Payment
            </h2>

            <div className="mt-5 space-y-2">

              {payment.status === "pending" && (
                <>
                  <button
                    disabled={actionLoading}
                    onClick={handleApprove}
                    className="flex w-full items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-left transition hover:bg-emerald-500/15 disabled:opacity-50"
                  >
                    <CheckCircle2
                      size={16}
                      className="text-emerald-400"
                    />

                    <div>
                      <p className="text-xs font-semibold text-emerald-400">
                        Approve Payment
                      </p>

                      <p className="mt-0.5 text-[10px] text-zinc-600">
                        Mark as received and active
                      </p>
                    </div>
                  </button>

                  <button
                    disabled={actionLoading}
                    onClick={() => setShowRejectModal(true)}
                    className="flex w-full items-center gap-3 rounded-xl border border-red-500/10 bg-red-500/5 px-4 py-3 text-left transition hover:bg-red-500/10 disabled:opacity-50"
                  >
                    <Ban
                      size={16}
                      className="text-red-400"
                    />

                    <div>
                      <p className="text-xs font-semibold text-red-400">
                        Reject Payment
                      </p>

                      <p className="mt-0.5 text-[10px] text-zinc-600">
                        Ask for a corrected screenshot or transfer
                      </p>
                    </div>
                  </button>
                </>
              )}

              {/* Refund */}

              {isCompleted && (
                <button
                  disabled={
                    actionLoading
                  }
                  onClick={() =>
                    setShowRefundModal(
                      true
                    )
                  }
                  className="flex w-full items-center gap-3 rounded-xl border border-red-500/10 bg-red-500/5 px-4 py-3 text-left transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className="text-red-400"
                  />

                  <div>
                    <p className="text-xs font-semibold text-red-400">
                      Refund Payment
                    </p>

                    <p className="mt-0.5 text-[10px] text-zinc-600">
                      Return this payment
                    </p>
                  </div>
                </button>
              )}

              {/* Already refunded */}

              {isRefunded && (
                <div className="flex items-center gap-3 rounded-xl border border-purple-500/10 bg-purple-500/5 px-4 py-3">

                  <CheckCircle2
                    size={17}
                    className="text-purple-400"
                  />

                  <div>
                    <p className="text-xs font-semibold text-purple-400">
                      Payment Refunded
                    </p>

                    <p className="mt-0.5 text-[10px] text-zinc-600">
                      This payment cannot be refunded again.
                    </p>
                  </div>

                </div>
              )}

              {/* Back */}

              <button
                onClick={() =>
                  navigate(
                    "/dashboard/payments"
                  )
                }
                className="flex w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-[#15171c] px-4 py-3 text-left transition hover:bg-white/[0.04]"
              >
                <ArrowLeft
                  size={16}
                  className="text-zinc-500"
                />

                <span className="text-xs font-semibold text-zinc-400">
                  Back to Payments
                </span>
              </button>

            </div>

            {/* Status */}

            <div className="mt-6 border-t border-white/[0.06] pt-5">

              <p className="text-[10px] uppercase tracking-wider text-zinc-600">
                Current Status
              </p>

              <div className="mt-3 flex items-center gap-2">
                <StatusDot
                  status={
                    payment.status
                  }
                />

                <span className="text-sm font-bold capitalize text-white">
                  {formatStatus(
                    payment.status
                  )}
                </span>
              </div>

            </div>

            {/* Received By */}

            <div className="mt-5 border-t border-white/[0.06] pt-5">

              <p className="text-[10px] uppercase tracking-wider text-zinc-600">
                Received By
              </p>

              <p className="mt-2 text-xs font-semibold text-zinc-300">
                {receivedByName}
              </p>

              {receivedBy.role && (
                <p className="mt-1 text-[10px] capitalize text-zinc-600">
                  {receivedBy.role}
                </p>
              )}

            </div>

          </div>

        </div>

      </div>

      {showRejectModal && (
        <Modal
          title="Reject Payment"
          description="Tell the member why the payment proof was rejected and ask them to resubmit a corrected screenshot or transfer."
          icon={Ban}
          danger
          onClose={() => setShowRejectModal(false)}
        >
          <textarea
            value={rejectReason}
            onChange={(event) => setRejectReason(event.target.value)}
            rows={4}
            placeholder="Reason for rejection..."
            className="mt-4 w-full resize-none rounded-xl border border-white/[0.06] bg-[#15171c] p-4 text-sm text-white outline-none placeholder:text-zinc-700 focus:border-red-500/30"
          />

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => setShowRejectModal(false)}
              className="flex-1 rounded-xl border border-white/[0.06] px-4 py-3 text-xs font-bold text-zinc-400 transition hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={actionLoading || !rejectReason.trim()}
              onClick={handleReject}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-3 text-xs font-bold text-white disabled:opacity-50"
            >
              {actionLoading ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Ban size={15} />
              )}

              Reject Payment
            </button>
          </div>
        </Modal>
      )}

      {/* ---------------------------------
          Refund Modal
      --------------------------------- */}

      {showRefundModal && (
        <Modal
          title="Refund Payment"
          description="This action will mark the payment as refunded and recalculate the subscription balance."
          icon={RefreshCw}
          danger
          onClose={() =>
            setShowRefundModal(false)
          }
        >

          <div className="rounded-xl border border-red-500/10 bg-red-500/5 p-4">

            <p className="text-[10px] uppercase tracking-wider text-red-400">
              Refund Amount
            </p>

            <p className="mt-1 text-xl font-black text-white">
              {formatCurrency(
                payment.amount,
                payment.currency
              )}
            </p>

          </div>

          <textarea
            value={refundReason}
            onChange={(event) =>
              setRefundReason(
                event.target.value
              )
            }
            rows={4}
            placeholder="Refund reason..."
            className="mt-4 w-full resize-none rounded-xl border border-white/[0.06] bg-[#15171c] p-4 text-sm text-white outline-none placeholder:text-zinc-700 focus:border-red-500/30"
          />

          <div className="mt-4 flex gap-2">

            <button
              type="button"
              disabled={
                actionLoading
              }
              onClick={() =>
                setShowRefundModal(
                  false
                )
              }
              className="flex-1 rounded-xl border border-white/[0.06] px-4 py-3 text-xs font-bold text-zinc-400 transition hover:text-white disabled:opacity-50"
            >
              Keep Payment
            </button>

            <button
              type="button"
              disabled={
                actionLoading
              }
              onClick={
                handleRefund
              }
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-3 text-xs font-bold text-white disabled:opacity-50"
            >

              {actionLoading ? (
                <Loader2
                  size={15}
                  className="animate-spin"
                />
              ) : (
                <RefreshCw size={15} />
              )}

              Refund Payment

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

const InfoCard = ({
  label,
  value,
  highlight = false,
}) => (
  <div className="rounded-xl bg-[#15171c] p-4">

    <p className="text-[9px] uppercase tracking-wider text-zinc-600">
      {label}
    </p>

    <p
      className={`mt-2 text-sm font-bold ${
        highlight
          ? "text-[#ff6500]"
          : "text-zinc-300"
      }`}
    >
      {value}
    </p>

  </div>
);

const DateCard = ({
  label,
  value,
}) => (
  <div className="rounded-xl bg-[#15171c] p-3">

    <div className="flex items-center gap-2">

      <CalendarDays
        size={13}
        className="text-[#ff6500]"
      />

      <p className="text-[9px] uppercase tracking-wider text-zinc-600">
        {label}
      </p>

    </div>

    <p className="mt-2 text-xs font-bold text-zinc-300">
      {formatDate(value)}
    </p>

  </div>
);

const PaymentStatusBadge = ({
  status,
}) => {

  const styles = {
    completed:
      "bg-emerald-500/10 text-emerald-400",
    paid:
      "bg-emerald-500/10 text-emerald-400",
    active:
      "bg-emerald-500/10 text-emerald-400",
    pending:
      "bg-yellow-500/10 text-yellow-400",
    partial:
      "bg-orange-500/10 text-orange-400",
    failed:
      "bg-red-500/10 text-red-400",
    refunded:
      "bg-purple-500/10 text-purple-400",
    cancelled:
      "bg-zinc-500/10 text-zinc-400",
    expired:
      "bg-zinc-500/10 text-zinc-400",
  };

  return (
    <span
      className={`inline-flex rounded-lg px-3 py-2 text-[9px] font-bold uppercase tracking-wider ${
        styles[status] ||
        "bg-zinc-500/10 text-zinc-400"
      }`}
    >
      {formatStatus(
        status || "unknown"
      )}
    </span>
  );
};

const StatusDot = ({
  status,
}) => {

  const styles = {
    completed:
      "bg-emerald-400",
    active:
      "bg-emerald-400",
    paid:
      "bg-emerald-400",
    pending:
      "bg-yellow-400",
    partial:
      "bg-orange-400",
    failed:
      "bg-red-400",
    refunded:
      "bg-purple-400",
    cancelled:
      "bg-zinc-400",
    expired:
      "bg-zinc-400",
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

            <p className="mt-1 text-[10px] leading-4 text-zinc-600">
              {description}
            </p>

          </div>

        </div>

        <button
          onClick={onClose}
          className="text-zinc-600 transition hover:text-white"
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

const formatStatus = (
  value = ""
) =>
  value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );

const formatMethod = (
  value = ""
) =>
  value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );

const formatDate = (
  date
) => {
  if (!date) return "—";

  const parsed = new Date(date);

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
      hour: "numeric",
      minute: "2-digit",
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

export default PaymentDetails;