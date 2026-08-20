import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  CreditCard,
  Wallet,
  ClipboardCheck,
  Dumbbell,
  Activity,
  Edit3,
  Archive,
  Loader2,
  AlertCircle,
  ShieldCheck,
  HeartPulse,
  Clock3,
} from "lucide-react";

import {
  getMember,
  archiveMember,
} from "../api/memberApi";

const MemberProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [archiving, setArchiving] = useState(false);

  useEffect(() => {
    loadMember();
  }, [id]);

  const loadMember = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMember(id);

      console.log(
        "MEMBER PROFILE RESPONSE:",
        response
      );

      setMember(
        response?.data?.member ||
        response?.data ||
        null
      );
    } catch (err) {
      console.error(
        "MEMBER PROFILE ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
        "Unable to load member."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to archive this member?"
    );

    if (!confirmed) return;

    try {
      setArchiving(true);

      await archiveMember(id);

      navigate(
        "/dashboard/members",
        { replace: true }
      );
    } catch (err) {
      console.error(
        "ARCHIVE MEMBER ERROR:",
        err
      );

      alert(
        err?.response?.data?.message ||
        "Unable to archive member."
      );
    } finally {
      setArchiving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex items-center gap-3 text-zinc-500">
          <Loader2
            size={20}
            className="animate-spin text-[#ff6500]"
          />
          <span className="text-sm">
            Loading member...
          </span>
        </div>
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-6">

        <div className="w-full max-w-md rounded-2xl border border-red-500/10 bg-[#1d2027] p-8 text-center">

          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-400">
            <AlertCircle size={22} />
          </div>

          <h2 className="text-base font-bold text-white">
            Member unavailable
          </h2>

          <p className="mt-2 text-xs text-zinc-500">
            {error || "Member could not be found."}
          </p>

          <button
            onClick={() =>
              navigate("/dashboard/members")
            }
            className="mt-6 rounded-lg bg-[#ff6500] px-5 py-2.5 text-xs font-bold text-white"
          >
            Back to Members
          </button>

        </div>

      </div>
    );
  }

  const user = member.user || {};

  const fullName =
    `${user.firstName || ""} ${
      user.lastName || ""
    }`.trim();

  const fitness =
    member.fitnessProfile || {};

  const emergency =
    member.emergencyContact || {};

  const status =
    member.status || "inactive";

  return (
    <div className="space-y-6">

      {/* Header */}

      <div>

        <button
          onClick={() =>
            navigate("/dashboard/members")
          }
          className="mb-5 flex items-center gap-2 text-xs font-medium text-zinc-500 transition hover:text-white"
        >
          <ArrowLeft size={15} />
          Back to Members
        </button>

        <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5">

          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

            <div className="flex items-center gap-4">

              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#ff6500]/10 text-lg font-black text-[#ff6500]">
                {user.firstName?.[0] || ""}
                {user.lastName?.[0] || ""}
              </div>

              <div>

                <div className="flex flex-wrap items-center gap-3">

                  <h1 className="text-xl font-bold text-white">
                    {fullName || "Unnamed Member"}
                  </h1>

                  <StatusBadge
                    status={status}
                  />

                </div>

                <p className="mt-1 text-xs text-zinc-500">
                  {member.memberNumber}
                </p>

                <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-zinc-500">

                  {user.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail size={13} />
                      {user.email}
                    </span>
                  )}

                  {user.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone size={13} />
                      {user.phone}
                    </span>
                  )}

                </div>

              </div>

            </div>

            <div className="flex gap-2">

              <button
                onClick={() =>
                  navigate(
                    `/dashboard/members/${id}/edit`
                  )
                }
                className="flex h-10 items-center gap-2 rounded-lg border border-white/[0.06] px-4 text-xs font-semibold text-zinc-400 transition hover:bg-white/5 hover:text-white"
              >
                <Edit3 size={15} />
                Edit
              </button>

              <button
                onClick={handleArchive}
                disabled={archiving}
                className="flex h-10 items-center gap-2 rounded-lg border border-red-500/10 px-4 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
              >
                {archiving ? (
                  <Loader2
                    size={15}
                    className="animate-spin"
                  />
                ) : (
                  <Archive size={15} />
                )}

                Archive
              </button>

            </div>

          </div>

        </div>

      </div>

      {/* Stats */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          icon={ShieldCheck}
          label="Membership"
          value={
            status === "active"
              ? "Active"
              : formatStatus(status)
          }
          detail={
            member.joinedAt
              ? `Joined ${formatDate(
                  member.joinedAt
                )}`
              : "No join date"
          }
        />

        <StatCard
          icon={Activity}
          label="Last Visit"
          value={
            member.lastVisit
              ? formatDate(member.lastVisit)
              : "No visits"
          }
          detail="Latest gym activity"
        />

        <StatCard
          icon={HeartPulse}
          label="Fitness Goal"
          value={
            fitness.goal
              ? formatStatus(fitness.goal)
              : "Not set"
          }
          detail={
            fitness.weight
              ? `${fitness.weight} kg`
              : "Weight not recorded"
          }
        />

        <StatCard
          icon={CalendarDays}
          label="Member Since"
          value={
            member.joinedAt
              ? formatDate(member.joinedAt)
              : "Unknown"
          }
          detail={member.memberNumber}
        />

      </div>

      {/* Main */}

      <div className="grid gap-6 xl:grid-cols-2">

        {/* Personal Information */}

        <Panel
          title="Personal Information"
          icon={UserRound}
        >

          <InfoGrid>

            <InfoItem
              label="First Name"
              value={user.firstName}
            />

            <InfoItem
              label="Last Name"
              value={user.lastName}
            />

            <InfoItem
              label="Email"
              value={user.email}
            />

            <InfoItem
              label="Phone"
              value={user.phone}
            />

            <InfoItem
              label="Date of Birth"
              value={
                member.dateOfBirth
                  ? formatDate(
                      member.dateOfBirth
                    )
                  : null
              }
            />

            <InfoItem
              label="Gender"
              value={
                member.gender
                  ? formatStatus(
                      member.gender
                    )
                  : null
              }
            />

            <InfoItem
              label="City"
              value={member.city}
            />

            <InfoItem
              label="Address"
              value={member.address}
            />

          </InfoGrid>

        </Panel>

        {/* Fitness */}

        <Panel
          title="Fitness Profile"
          icon={Dumbbell}
        >

          <InfoGrid>

            <InfoItem
              label="Goal"
              value={
                fitness.goal
                  ? formatStatus(
                      fitness.goal
                    )
                  : null
              }
            />

            <InfoItem
              label="Height"
              value={
                fitness.height
                  ? `${fitness.height} cm`
                  : null
              }
            />

            <InfoItem
              label="Weight"
              value={
                fitness.weight
                  ? `${fitness.weight} kg`
                  : null
              }
            />

            <InfoItem
              label="BMI"
              value={calculateBMI(
                fitness.height,
                fitness.weight
              )}
            />

          </InfoGrid>

          {fitness.medicalNotes && (
            <NoteBox
              title="Medical Notes"
              text={fitness.medicalNotes}
            />
          )}

          {fitness.trainerNotes && (
            <NoteBox
              title="Trainer Notes"
              text={fitness.trainerNotes}
            />
          )}

        </Panel>

        {/* Emergency */}

        <Panel
          title="Emergency Contact"
          icon={Phone}
        >

          <InfoGrid>

            <InfoItem
              label="Name"
              value={emergency.name}
            />

            <InfoItem
              label="Relationship"
              value={emergency.relationship}
            />

            <InfoItem
              label="Phone"
              value={emergency.phone}
            />

          </InfoGrid>

        </Panel>

        {/* Account */}

        <Panel
          title="Account Information"
          icon={CreditCard}
        >

          <InfoGrid>

            <InfoItem
              label="Member Number"
              value={member.memberNumber}
            />

            <InfoItem
              label="Status"
              value={formatStatus(status)}
            />

            <InfoItem
              label="Joined"
              value={
                member.joinedAt
                  ? formatDate(
                      member.joinedAt
                    )
                  : null
              }
            />

            <InfoItem
              label="Last Updated"
              value={
                member.updatedAt
                  ? formatDate(
                      member.updatedAt
                    )
                  : null
              }
            />

          </InfoGrid>

        </Panel>

      </div>

      {/* Empty future modules */}

      <div className="grid gap-6 xl:grid-cols-3">

        <EmptyModule
          icon={CreditCard}
          title="Subscription"
          description="Active subscription details will appear here."
        />

        <EmptyModule
          icon={Wallet}
          title="Payments"
          description="Member payment history will appear here."
        />

        <EmptyModule
          icon={ClipboardCheck}
          title="Attendance"
          description="Attendance history will appear here."
        />

      </div>

      <div className="grid gap-6 xl:grid-cols-2">

        <EmptyModule
          icon={Dumbbell}
          title="Training"
          description="Trainer assignments and training sessions will appear here."
        />

        <EmptyModule
          icon={Clock3}
          title="Activity"
          description="Recent member activity will appear here."
        />

      </div>

    </div>
  );
};

/* -----------------------------------------
   Components
----------------------------------------- */

const Panel = ({
  title,
  icon: Icon,
  children,
}) => (
  <section className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5">

    <div className="mb-5 flex items-center gap-3">

      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ff6500]/10 text-[#ff6500]">
        <Icon size={17} />
      </div>

      <h2 className="text-sm font-bold text-white">
        {title}
      </h2>

    </div>

    {children}

  </section>
);

const InfoGrid = ({
  children,
}) => (
  <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
    {children}
  </div>
);

const InfoItem = ({
  label,
  value,
}) => (
  <div>

    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
      {label}
    </p>

    <p className="mt-1 text-xs font-medium text-zinc-300">
      {value || "Not provided"}
    </p>

  </div>
);

const StatCard = ({
  icon: Icon,
  label,
  value,
  detail,
}) => (
  <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5">

    <div className="flex items-start justify-between">

      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
          {label}
        </p>

        <p className="mt-2 text-lg font-bold text-white">
          {value}
        </p>

        <p className="mt-1 text-[10px] text-zinc-600">
          {detail}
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
    className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase ${
      status === "active"
        ? "bg-emerald-500/10 text-emerald-400"
        : status === "suspended"
        ? "bg-red-500/10 text-red-400"
        : "bg-zinc-500/10 text-zinc-400"
    }`}
  >
    {formatStatus(status)}
  </span>
);

const NoteBox = ({
  title,
  text,
}) => (
  <div className="mt-5 rounded-xl border border-white/[0.05] bg-[#15171c] p-4">

    <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
      {title}
    </p>

    <p className="text-xs leading-5 text-zinc-400">
      {text}
    </p>

  </div>
);

const EmptyModule = ({
  icon: Icon,
  title,
  description,
}) => (
  <section className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5">

    <div className="flex items-center gap-3">

      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ff6500]/10 text-[#ff6500]">
        <Icon size={17} />
      </div>

      <h2 className="text-sm font-bold text-white">
        {title}
      </h2>

    </div>

    <div className="mt-6 rounded-xl border border-dashed border-white/[0.06] p-6 text-center">

      <p className="text-xs text-zinc-600">
        {description}
      </p>

    </div>

  </section>
);

/* -----------------------------------------
   Helpers
----------------------------------------- */

const formatStatus = (value = "") => {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
};

const formatDate = (date) => {
  if (!date) return "Unknown";

  return new Intl.DateTimeFormat(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  ).format(new Date(date));
};

const calculateBMI = (
  height,
  weight
) => {
  if (!height || !weight) {
    return null;
  }

  const meters = Number(height) / 100;

  if (!meters) return null;

  return (
    Number(weight) /
    (meters * meters)
  ).toFixed(1);
};

export default MemberProfile;