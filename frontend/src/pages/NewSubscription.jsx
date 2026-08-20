import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Check,
  ChevronDown,
  CreditCard,
  Loader2,
  UserRound,
  CalendarDays,
  RefreshCw,
  FileText,
  AlertCircle,
} from "lucide-react";

import {
  createSubscription,
} from "../api/subscriptionApi";

import {
  getMembers,
} from "../api/memberApi";

import {
  getMembershipPlans,
} from "../api/planApi";


const NewSubscription = () => {
  const navigate = useNavigate();

  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);

  const [memberId, setMemberId] =
    useState("");

  const [planId, setPlanId] =
    useState("");

  const [startDate, setStartDate] =
    useState(
      new Date()
        .toISOString()
        .split("T")[0]
    );

  const [autoRenew, setAutoRenew] =
    useState(false);

  const [notes, setNotes] =
    useState("");

  const [memberSearch, setMemberSearch] =
    useState("");

  const [showMembers, setShowMembers] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  // -----------------------------------------
  // Load members + plans
  // -----------------------------------------

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        membersResponse,
        plansResponse,
      ] = await Promise.all([
        getMembers(),
        getMembershipPlans(),
      ]);

      console.log(
        "MEMBERS RESPONSE:",
        membersResponse
      );

      console.log(
        "PLANS RESPONSE:",
        plansResponse
      );

      const memberData =
        membersResponse?.data?.members ||
        membersResponse?.data ||
        [];

      const planData =
        plansResponse?.data?.plans ||
        plansResponse?.data ||
        [];

      setMembers(
        Array.isArray(memberData)
          ? memberData
          : []
      );

      setPlans(
        Array.isArray(planData)
          ? planData
          : []
      );

    } catch (err) {
      console.error(
        "NEW SUBSCRIPTION LOAD ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to load members and membership plans."
      );
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------
  // Selected member
  // -----------------------------------------

  const selectedMember =
    members.find(
      (member) =>
        member._id === memberId
    );

  // -----------------------------------------
  // Selected plan
  // -----------------------------------------

  const selectedPlan =
    plans.find(
      (plan) =>
        plan._id === planId
    );

  // -----------------------------------------
  // Filter members
  // -----------------------------------------

  const filteredMembers =
    useMemo(() => {
      const value =
        memberSearch
          .toLowerCase()
          .trim();

      if (!value) {
        return members.slice(0, 10);
      }

      return members
        .filter((member) => {
          const user =
            member.user || {};

          const name =
            `${user.firstName || ""} ${
              user.lastName || ""
            }`.toLowerCase();

          const number =
            (
              member.memberNumber || ""
            ).toLowerCase();

          return (
            name.includes(value) ||
            number.includes(value)
          );
        })
        .slice(0, 10);

    }, [
      members,
      memberSearch,
    ]);

  // -----------------------------------------
  // Select member
  // -----------------------------------------

  const handleSelectMember = (
    member
  ) => {
    setMemberId(member._id);

    const user =
      member.user || {};

    setMemberSearch(
      `${user.firstName || ""} ${
        user.lastName || ""
      }`.trim()
    );

    setShowMembers(false);
  };

  // -----------------------------------------
  // Calculate end date preview
  // -----------------------------------------

  const calculatedEndDate =
    useMemo(() => {
      if (
        !startDate ||
        !selectedPlan
      ) {
        return null;
      }

      const date =
        new Date(startDate);

      const duration =
        Number(
          selectedPlan.duration
        );

      switch (
        selectedPlan.durationUnit
      ) {
        case "day":
          date.setDate(
            date.getDate() +
              duration
          );
          break;

        case "week":
          date.setDate(
            date.getDate() +
              duration * 7
          );
          break;

        case "month":
          date.setMonth(
            date.getMonth() +
              duration
          );
          break;

        case "year":
          date.setFullYear(
            date.getFullYear() +
              duration
          );
          break;

        default:
          return null;
      }

      return date;

    }, [
      startDate,
      selectedPlan,
    ]);

  // -----------------------------------------
  // Submit
  // -----------------------------------------

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!memberId) {
      setError(
        "Please select a member."
      );
      return;
    }

    if (!planId) {
      setError(
        "Please select a membership plan."
      );
      return;
    }

    if (!startDate) {
      setError(
        "Please select a start date."
      );
      return;
    }

    try {
      setSubmitting(true);

      const response =
        await createSubscription({
          memberId,
          planId,
          startDate,
          autoRenew,
          notes,
        });

      console.log(
        "CREATE SUBSCRIPTION RESPONSE:",
        response
      );

      setSuccess(
        "Subscription created successfully."
      );

      setTimeout(() => {
        navigate(
          "/dashboard/subscriptions"
        );
      }, 900);

    } catch (err) {
      console.error(
        "CREATE SUBSCRIPTION ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to create subscription."
      );
    } finally {
      setSubmitting(false);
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
            Loading subscription form...
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Header */}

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
            Membership
          </p>

          <h1 className="mt-1 text-2xl font-black text-white">
            New Subscription
          </h1>

          <p className="mt-1 text-xs text-zinc-500">
            Create a new membership subscription.
          </p>

        </div>

      </div>

      {/* Error */}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/10 bg-red-500/5 px-4 py-3">

          <AlertCircle
            size={17}
            className="shrink-0 text-red-400"
          />

          <p className="text-xs text-red-400">
            {error}
          </p>

        </div>
      )}

      {/* Success */}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/10 bg-emerald-500/5 px-4 py-3">

          <Check
            size={17}
            className="text-emerald-400"
          />

          <p className="text-xs text-emerald-400">
            {success}
          </p>

        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid gap-6 lg:grid-cols-[1fr_320px]"
      >

        {/* Main form */}

        <div className="space-y-6">

          {/* Member */}

          <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

            <SectionTitle
              icon={UserRound}
              title="Member"
              description="Choose the member receiving this subscription."
            />

            <div className="relative mt-6">

              <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                Member
              </label>

              <div className="relative">

                <UserRound
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"
                />

                <input
                  value={
                    selectedMember
                      ? `${selectedMember.user?.firstName || ""} ${
                          selectedMember.user?.lastName || ""
                        }`.trim()
                      : memberSearch
                  }
                  onChange={(event) => {
                    setMemberId("");
                    setMemberSearch(
                      event.target.value
                    );
                    setShowMembers(true);
                  }}
                  onFocus={() =>
                    setShowMembers(true)
                  }
                  placeholder="Search member name or member number..."
                  className="h-12 w-full rounded-xl border border-white/[0.06] bg-[#15171c] pl-10 pr-10 text-sm text-white outline-none placeholder:text-zinc-700 focus:border-[#ff6500]/40"
                />

                <ChevronDown
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600"
                />

              </div>

              {showMembers &&
                filteredMembers.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-xl border border-white/[0.06] bg-[#242730] p-1 shadow-2xl">

                    {filteredMembers.map(
                      (member) => {
                        const user =
                          member.user ||
                          {};

                        const name =
                          `${user.firstName || "Unknown"} ${
                            user.lastName || ""
                          }`.trim();

                        const initials =
                          `${user.firstName?.[0] || "M"}${
                            user.lastName?.[0] || ""
                          }`;

                        return (
                          <button
                            type="button"
                            key={member._id}
                            onClick={() =>
                              handleSelectMember(
                                member
                              )
                            }
                            className="flex w-full items-center gap-3 rounded-lg p-3 text-left transition hover:bg-white/5"
                          >

                            {member.profileImage ||
                            user.profileImage ? (
                              <img
                                src={
                                  member.profileImage ||
                                  user.profileImage
                                }
                                alt={name}
                                className="h-9 w-9 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff6500]/10 text-[10px] font-bold text-[#ff6500]">
                                {initials}
                              </div>
                            )}

                            <div className="min-w-0 flex-1">

                              <p className="truncate text-xs font-semibold text-white">
                                {name}
                              </p>

                              <p className="mt-0.5 text-[10px] text-zinc-600">
                                {member.memberNumber ||
                                  "No member number"}
                              </p>

                            </div>

                            {member._id ===
                              memberId && (
                              <Check
                                size={16}
                                className="text-[#ff6500]"
                              />
                            )}

                          </button>
                        );
                      }
                    )}

                  </div>
                )}

            </div>

            {selectedMember && (
              <div className="mt-4 rounded-xl border border-white/[0.05] bg-[#15171c] p-4">

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff6500]/10 text-xs font-bold text-[#ff6500]">
                    {selectedMember.user?.firstName?.[0]}
                    {selectedMember.user?.lastName?.[0]}
                  </div>

                  <div>

                    <p className="text-xs font-semibold text-white">
                      {selectedMember.user?.firstName}{" "}
                      {selectedMember.user?.lastName}
                    </p>

                    <p className="text-[10px] text-zinc-600">
                      {selectedMember.memberNumber}
                    </p>

                  </div>

                </div>

              </div>
            )}

          </div>

          {/* Plan */}

          <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

            <SectionTitle
              icon={CreditCard}
              title="Membership Plan"
              description="Select the membership plan."
            />

            <div className="mt-6">

              <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                Plan
              </label>

              <select
                value={planId}
                onChange={(event) =>
                  setPlanId(
                    event.target.value
                  )
                }
                className="h-12 w-full rounded-xl border border-white/[0.06] bg-[#15171c] px-4 text-sm text-white outline-none focus:border-[#ff6500]/40"
              >

                <option value="">
                  Select membership plan
                </option>

                {plans.map((plan) => (
                  <option
                    key={plan._id}
                    value={plan._id}
                  >
                    {plan.name} —{" "}
                    {Number(
                      plan.price
                    ).toLocaleString()}{" "}
                    {plan.currency || "ETB"}
                  </option>
                ))}

              </select>

            </div>

            {selectedPlan && (
              <div className="mt-4 rounded-xl border border-[#ff6500]/10 bg-[#ff6500]/5 p-4">

                <div className="flex items-start justify-between gap-4">

                  <div>

                    <p className="text-sm font-bold text-white">
                      {selectedPlan.name}
                    </p>

                    <p className="mt-1 text-[11px] text-zinc-500">
                      {selectedPlan.description ||
                        "Membership plan"}
                    </p>

                  </div>

                  <div className="text-right">

                    <p className="text-lg font-black text-[#ff6500]">
                      {Number(
                        selectedPlan.price
                      ).toLocaleString()}{" "}
                      {selectedPlan.currency ||
                        "ETB"}
                    </p>

                    <p className="text-[10px] text-zinc-600">
                      {selectedPlan.duration}{" "}
                      {selectedPlan.durationUnit}
                      {selectedPlan.duration > 1
                        ? "s"
                        : ""}
                    </p>

                  </div>

                </div>

              </div>
            )}

          </div>

          {/* Schedule */}

          <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

            <SectionTitle
              icon={CalendarDays}
              title="Subscription Period"
              description="Choose when the membership begins."
            />

            <div className="mt-6 grid gap-4 md:grid-cols-2">

              <div>

                <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Start Date
                </label>

                <input
                  type="date"
                  value={startDate}
                  onChange={(event) =>
                    setStartDate(
                      event.target.value
                    )
                  }
                  className="h-12 w-full rounded-xl border border-white/[0.06] bg-[#15171c] px-4 text-sm text-white outline-none focus:border-[#ff6500]/40"
                />

              </div>

              <div>

                <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  End Date
                </label>

                <div className="flex h-12 items-center rounded-xl border border-white/[0.06] bg-[#15171c] px-4 text-sm text-zinc-400">

                  {calculatedEndDate
                    ? calculatedEndDate.toLocaleDateString(
                        "en-US",
                        {
                          month:
                            "short",
                          day: "numeric",
                          year: "numeric",
                        }
                      )
                    : "Select a plan"}

                </div>

              </div>

            </div>

          </div>

          {/* Notes */}

          <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6">

            <SectionTitle
              icon={FileText}
              title="Notes"
              description="Optional internal notes."
            />

            <textarea
              value={notes}
              onChange={(event) =>
                setNotes(
                  event.target.value
                )
              }
              rows={4}
              maxLength={1000}
              placeholder="Add notes about this subscription..."
              className="mt-6 w-full resize-none rounded-xl border border-white/[0.06] bg-[#15171c] p-4 text-sm text-white outline-none placeholder:text-zinc-700 focus:border-[#ff6500]/40"
            />

          </div>

        </div>

        {/* Summary */}

        <div className="lg:sticky lg:top-6 lg:h-fit">

          <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1d2027]">

            <div className="border-b border-white/[0.06] p-5">

              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff6500]">
                Summary
              </p>

              <h2 className="mt-1 text-lg font-black text-white">
                Subscription
              </h2>

            </div>

            <div className="space-y-5 p-5">

              <SummaryRow
                label="Member"
                value={
                  selectedMember
                    ? `${selectedMember.user?.firstName || ""} ${
                        selectedMember.user?.lastName || ""
                      }`
                    : "Not selected"
                }
              />

              <SummaryRow
                label="Plan"
                value={
                  selectedPlan?.name ||
                  "Not selected"
                }
              />

              <SummaryRow
                label="Duration"
                value={
                  selectedPlan
                    ? `${selectedPlan.duration} ${selectedPlan.durationUnit}${selectedPlan.duration > 1 ? "s" : ""}`
                    : "—"
                }
              />

              <SummaryRow
                label="Start"
                value={
                  startDate ||
                  "—"
                }
              />

              <SummaryRow
                label="End"
                value={
                  calculatedEndDate
                    ? calculatedEndDate.toLocaleDateString(
                        "en-US"
                      )
                    : "—"
                }
              />

              <div className="border-t border-white/[0.06] pt-5">

                <div className="flex items-end justify-between">

                  <div>

                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                      Total
                    </p>

                    <p className="mt-1 text-2xl font-black text-white">
                      {selectedPlan
                        ? Number(
                            selectedPlan.price
                          ).toLocaleString()
                        : "0"}
                    </p>

                  </div>

                  <p className="pb-1 text-xs font-semibold text-zinc-500">
                    {selectedPlan?.currency ||
                      "ETB"}
                  </p>

                </div>

              </div>

              {/* Auto renew */}

              <button
                type="button"
                onClick={() =>
                  setAutoRenew(
                    !autoRenew
                  )
                }
                className="flex w-full items-center justify-between rounded-xl border border-white/[0.06] bg-[#15171c] p-4 text-left"
              >

                <div className="flex items-center gap-3">

                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      autoRenew
                        ? "bg-[#ff6500]/10 text-[#ff6500]"
                        : "bg-white/[0.03] text-zinc-600"
                    }`}
                  >
                    <RefreshCw
                      size={16}
                    />
                  </div>

                  <div>

                    <p className="text-xs font-semibold text-white">
                      Auto Renewal
                    </p>

                    <p className="text-[10px] text-zinc-600">
                      {autoRenew
                        ? "Enabled"
                        : "Disabled"}
                    </p>

                  </div>

                </div>

                <div
                  className={`h-5 w-9 rounded-full p-0.5 transition ${
                    autoRenew
                      ? "bg-[#ff6500]"
                      : "bg-zinc-700"
                  }`}
                >

                  <div
                    className={`h-4 w-4 rounded-full bg-white transition ${
                      autoRenew
                        ? "translate-x-4"
                        : ""
                    }`}
                  />

                </div>

              </button>

              <button
                type="submit"
                disabled={
                  submitting ||
                  !memberId ||
                  !planId
                }
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ff6500] text-sm font-bold text-white shadow-lg shadow-orange-500/10 transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
              >

                {submitting ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />

                    Creating...
                  </>
                ) : (
                  <>
                    <Check size={17} />

                    Create Subscription
                  </>
                )}

              </button>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/dashboard/subscriptions"
                  )
                }
                className="w-full text-xs font-semibold text-zinc-600 transition hover:text-white"
              >
                Cancel
              </button>

            </div>

          </div>

        </div>

      </form>

    </div>
  );
};


/* -----------------------------------------
   Section Title
----------------------------------------- */

const SectionTitle = ({
  icon: Icon,
  title,
  description,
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
        {description}
      </p>

    </div>

  </div>
);


/* -----------------------------------------
   Summary Row
----------------------------------------- */

const SummaryRow = ({
  label,
  value,
}) => (
  <div className="flex items-center justify-between gap-4">

    <span className="text-[10px] uppercase tracking-wider text-zinc-600">
      {label}
    </span>

    <span className="max-w-[170px] truncate text-right text-xs font-semibold text-zinc-300">
      {value}
    </span>

  </div>
);


export default NewSubscription;