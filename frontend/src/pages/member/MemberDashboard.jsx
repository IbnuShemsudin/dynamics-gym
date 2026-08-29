import {
  CreditCard,
  CalendarCheck,
  Dumbbell,
  Crown,
  ArrowRight,
  Activity,
  Clock3,
  CheckCircle2,
  AlertCircle,
  User,
  Target,
  Scale,
  Ruler,
  Zap,
  ChevronRight,
  CalendarDays,
  TrendingUp,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

const MemberDashboard = () => {
  const { user, member } = useAuth();

  const location = useLocation();

  const successMessage =
    location.state?.successMessage;

  // =========================================================
  // USER DATA
  // =========================================================

  const firstName =
    user?.firstName || "Member";

  const lastName =
    user?.lastName || "";

  const email =
    user?.email || "";

  const fullName =
    `${firstName} ${lastName}`.trim();

  const initials =
    `${firstName?.[0] || "M"}${lastName?.[0] || ""}`.toUpperCase();

  // =========================================================
  // MEMBER DATA
  // =========================================================

  const memberNumber =
    member?.memberNumber || "Not assigned";

  const status =
    member?.status || "active";

  const fitnessGoal =
    member?.fitnessProfile?.goal
      ?.replaceAll("_", " ") ||
    "General Fitness";

  const height =
    member?.fitnessProfile?.height;

  const weight =
    member?.fitnessProfile?.weight;

  const joinedAt =
    member?.joinedAt;

  const lastVisit =
    member?.lastVisit;

  // =========================================================
  // STATUS
  // =========================================================

  const statusConfig = {
    active: {
      label: "Active",
      className:
        "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
      icon: CheckCircle2,
    },

    inactive: {
      label: "Inactive",
      className:
        "border-zinc-500/20 bg-zinc-500/10 text-zinc-400",
      icon: AlertCircle,
    },

    suspended: {
      label: "Suspended",
      className:
        "border-red-500/20 bg-red-500/10 text-red-400",
      icon: AlertCircle,
    },

    expired: {
      label: "Expired",
      className:
        "border-orange-500/20 bg-orange-500/10 text-orange-400",
      icon: AlertCircle,
    },
  };

  const currentStatus =
    statusConfig[status] ||
    statusConfig.active;

  const StatusIcon =
    currentStatus.icon;

  // =========================================================
  // DATE FORMAT
  // =========================================================

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  };

  // =========================================================
  // LAST VISIT
  // =========================================================

  const lastVisitText =
    lastVisit
      ? formatDate(lastVisit)
      : "No visits yet";

  // =========================================================
  // DASHBOARD
  // =========================================================

  return (
    <div className="min-h-screen bg-[#080808] text-white">

      {/* =====================================================
          TOP HEADER
      ===================================================== */}

      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#080808]/90 backdrop-blur-xl">

        <div
          className="
            mx-auto
            flex
            max-w-7xl
            items-center
            justify-between
            px-4
            py-4
            sm:px-6
            lg:px-8
          "
        >

          {/* BRAND */}

          <Link
            to="/member-dashboard"
            className="group"
          >

            <div className="flex items-center gap-3">

              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-[#E7AE4F]/10
                  text-[#E7AE4F]
                  ring-1
                  ring-[#E7AE4F]/20
                "
              >
                <Dumbbell size={19} />
              </div>

              <div>

                <h1
                  className="
                    text-sm
                    font-bold
                    transition
                    group-hover:text-[#E7AE4F]
                  "
                >
                  Dynamics Gym
                </h1>

                <p className="text-[10px] text-white/35">
                  Member Portal
                </p>

              </div>

            </div>

          </Link>


          {/* USER */}

          <div className="flex items-center gap-3">

            <div className="hidden text-right sm:block">

              <p className="text-sm font-medium">
                {fullName}
              </p>

              <p className="text-[11px] text-white/35">
                {email}
              </p>

            </div>

            <div
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-full
                bg-[#E7AE4F]/10
                text-xs
                font-bold
                text-[#E7AE4F]
                ring-1
                ring-[#E7AE4F]/20
              "
            >
              {initials}
            </div>

          </div>

        </div>

      </header>


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main
        className="
          mx-auto
          max-w-7xl
          px-4
          py-8
          sm:px-6
          sm:py-10
          lg:px-8
        "
      >

        {/* ===================================================
            WELCOME HERO
        =================================================== */}

        <section
          className="
            relative
            overflow-hidden
            rounded-3xl
            border
            border-white/[0.08]
            bg-gradient-to-br
            from-[#151515]
            via-[#101010]
            to-[#0b0b0b]
            p-6
            sm:p-8
          "
        >

          {/* Decorative glow */}

          <div
            className="
              pointer-events-none
              absolute
              -right-24
              -top-24
              h-64
              w-64
              rounded-full
              bg-[#E7AE4F]/10
              blur-3xl
            "
          />

          <div
            className="
              pointer-events-none
              absolute
              -bottom-32
              right-20
              h-52
              w-52
              rounded-full
              bg-orange-500/5
              blur-3xl
            "
          />

          <div className="relative">

            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

              <div>

                <div className="mb-3 flex items-center gap-2">

                  <Sparkles
                    size={15}
                    className="text-[#E7AE4F]"
                  />

                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#E7AE4F]">
                    Member Dashboard
                  </p>

                </div>

                <h1
                  className="
                    text-3xl
                    font-black
                    tracking-tight
                    sm:text-4xl
                  "
                >
                  Welcome back,{" "}
                  <span className="text-[#E7AE4F]">
                    {firstName}
                  </span>
                </h1>

                <p
                  className="
                    mt-3
                    max-w-2xl
                    text-sm
                    leading-6
                    text-white/40
                  "
                >
                  Stay on top of your membership,
                  attendance, payments and training.
                  Keep pushing toward your fitness goals.
                </p>

              </div>


              {/* STATUS */}

              <div
                className={`
                  inline-flex
                  w-fit
                  items-center
                  gap-2
                  rounded-full
                  border
                  px-4
                  py-2
                  text-xs
                  font-semibold
                  ${currentStatus.className}
                `}
              >

                <StatusIcon size={14} />

                Membership {currentStatus.label}

              </div>

            </div>

          </div>

        </section>


        {/* ===================================================
            SUCCESS MESSAGE
        =================================================== */}

        {successMessage && (
          <div
            className="
              mt-5
              flex
              items-center
              gap-3
              rounded-2xl
              border
              border-emerald-500/20
              bg-emerald-500/10
              p-4
              text-sm
              text-emerald-200
            "
          >

            <CheckCircle2
              size={18}
              className="shrink-0 text-emerald-400"
            />

            <span>
              {successMessage}
            </span>

          </div>
        )}


        {/* ===================================================
            MEMBER ID / QUICK INFO
        =================================================== */}

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <InfoCard
            icon={ShieldCheck}
            label="Member Number"
            value={memberNumber}
          />

          <InfoCard
            icon={Activity}
            label="Membership"
            value={currentStatus.label}
            accent
          />

          <InfoCard
            icon={Target}
            label="Fitness Goal"
            value={fitnessGoal}
          />

          <InfoCard
            icon={Clock3}
            label="Last Visit"
            value={lastVisitText}
          />

        </section>


        {/* ===================================================
            MAIN GRID
        =================================================== */}

        <div
          className="
            mt-6
            grid
            gap-6
            lg:grid-cols-[1.5fr_1fr]
          "
        >

          {/* =================================================
              LEFT
          ================================================= */}

          <div className="space-y-6">

            {/* MEMBERSHIP */}

            <DashboardSection
              title="My Membership"
              subtitle="Your current membership overview"
              icon={Crown}
              href="/member-dashboard/membership"
            >

              <div className="grid gap-4 sm:grid-cols-2">

                <MembershipCard
                  label="Current Plan"
                  value="Active Membership"
                  icon={Crown}
                />

                <MembershipCard
                  label="Member Since"
                  value={formatDate(joinedAt)}
                  icon={CalendarDays}
                />

              </div>

            </DashboardSection>


            {/* QUICK ACTIONS */}

            <DashboardSection
              title="Quick Actions"
              subtitle="Jump directly to your most important areas"
              icon={Zap}
            >

              <div
                className="
                  grid
                  gap-3
                  sm:grid-cols-2
                "
              >

                <QuickAction
                  title="View Membership"
                  description="Check your plan and membership details"
                  href="/member-dashboard/membership"
                  icon={Crown}
                />

                <QuickAction
                  title="Make Payment"
                  description="Manage your gym payments"
                  href="/member-dashboard/payments"
                  icon={CreditCard}
                />

                <QuickAction
                  title="Check Attendance"
                  description="Review your gym visit history"
                  href="/member-dashboard/attendance"
                  icon={CalendarCheck}
                />

                <QuickAction
                  title="Training Sessions"
                  description="View your training schedule"
                  href="/member-dashboard/training"
                  icon={Dumbbell}
                />

              </div>

            </DashboardSection>


            {/* ACTIVITY */}

            <DashboardSection
              title="Recent Activity"
              subtitle="Your latest gym activity"
              icon={Activity}
            >

              <div className="space-y-1">

                <ActivityItem
                  icon={CalendarCheck}
                  title="Gym Attendance"
                  description={
                    lastVisit
                      ? `Last visit ${formatDate(lastVisit)}`
                      : "No attendance recorded yet"
                  }
                  href="/member-dashboard/attendance"
                />

                <ActivityItem
                  icon={CreditCard}
                  title="Payments"
                  description="View your recent transactions"
                  href="/member-dashboard/payments"
                />

                <ActivityItem
                  icon={Dumbbell}
                  title="Training"
                  description="View your training sessions"
                  href="/member-dashboard/training"
                />

              </div>

            </DashboardSection>

          </div>


          {/* =================================================
              RIGHT
          ================================================= */}

          <div className="space-y-6">

            {/* FITNESS PROFILE */}

            <DashboardSection
              title="Fitness Profile"
              subtitle="Your current fitness information"
              icon={Target}
            >

              <div className="space-y-3">

                <ProfileStat
                  icon={Target}
                  label="Goal"
                  value={fitnessGoal}
                />

                <ProfileStat
                  icon={Ruler}
                  label="Height"
                  value={
                    height
                      ? `${height} cm`
                      : "Not specified"
                  }
                />

                <ProfileStat
                  icon={Scale}
                  label="Weight"
                  value={
                    weight
                      ? `${weight} kg`
                      : "Not specified"
                  }
                />

              </div>

              <Link
                to="/member-dashboard/profile"
                className="
                  mt-4
                  flex
                  items-center
                  justify-between
                  rounded-xl
                  border
                  border-white/[0.06]
                  bg-white/[0.02]
                  px-4
                  py-3
                  text-xs
                  font-medium
                  text-white/60
                  transition
                  hover:border-[#E7AE4F]/20
                  hover:bg-[#E7AE4F]/5
                  hover:text-[#E7AE4F]
                "
              >

                Update Fitness Profile

                <ChevronRight size={15} />

              </Link>

            </DashboardSection>


            {/* PERFORMANCE */}

            <div
              className="
                relative
                overflow-hidden
                rounded-2xl
                border
                border-[#E7AE4F]/15
                bg-gradient-to-br
                from-[#E7AE4F]/10
                via-white/[0.02]
                to-transparent
                p-5
              "
            >

              <div
                className="
                  absolute
                  -right-8
                  -top-8
                  h-24
                  w-24
                  rounded-full
                  bg-[#E7AE4F]/10
                  blur-2xl
                "
              />

              <div className="relative">

                <div className="flex items-center gap-2">

                  <TrendingUp
                    size={17}
                    className="text-[#E7AE4F]"
                  />

                  <p className="text-xs font-semibold uppercase tracking-wider text-[#E7AE4F]">
                    Keep Going
                  </p>

                </div>

                <h3 className="mt-4 text-xl font-bold">
                  Consistency builds results.
                </h3>

                <p className="mt-2 text-xs leading-5 text-white/40">
                  Keep attending your sessions,
                  following your training plan and
                  staying consistent with your goals.
                </p>

                <Link
                  to="/member-dashboard/training"
                  className="
                    mt-5
                    inline-flex
                    items-center
                    gap-2
                    text-xs
                    font-semibold
                    text-[#E7AE4F]
                  "
                >

                  View Training

                  <ArrowRight size={14} />

                </Link>

              </div>

            </div>


            {/* ACCOUNT */}

            <DashboardSection
              title="Account"
              subtitle="Your member account"
              icon={User}
            >

              <div className="flex items-center gap-4">

                <div
                  className="
                    flex
                    h-14
                    w-14
                    shrink-0
                    items-center
                    justify-center
                    rounded-2xl
                    bg-[#E7AE4F]/10
                    text-lg
                    font-bold
                    text-[#E7AE4F]
                  "
                >
                  {initials}
                </div>

                <div className="min-w-0">

                  <p className="truncate text-sm font-semibold">
                    {fullName}
                  </p>

                  <p className="mt-1 truncate text-xs text-white/35">
                    {email}
                  </p>

                </div>

              </div>

            </DashboardSection>

          </div>

        </div>

      </main>

    </div>
  );
};


// ============================================================
// INFO CARD
// ============================================================

const InfoCard = ({
  icon: Icon,
  label,
  value,
  accent = false,
}) => (
  <div
    className="
      rounded-2xl
      border
      border-white/[0.07]
      bg-[#111111]
      p-4
      transition
      hover:border-white/[0.12]
    "
  >

    <div className="flex items-center gap-3">

      <div
        className={`
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-xl
          ${
            accent
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-white/[0.04] text-[#E7AE4F]"
          }
        `}
      >
        <Icon size={17} />
      </div>

      <div className="min-w-0">

        <p className="text-[10px] uppercase tracking-wider text-white/30">
          {label}
        </p>

        <p className="mt-1 truncate text-sm font-semibold capitalize">
          {value}
        </p>

      </div>

    </div>

  </div>
);


// ============================================================
// DASHBOARD SECTION
// ============================================================

const DashboardSection = ({
  title,
  subtitle,
  icon: Icon,
  href,
  children,
}) => (
  <section
    className="
      rounded-2xl
      border
      border-white/[0.07]
      bg-[#111111]
      p-5
      sm:p-6
    "
  >

    <div className="mb-5 flex items-start justify-between">

      <div className="flex items-center gap-3">

        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-[#E7AE4F]/10
            text-[#E7AE4F]
          "
        >
          <Icon size={17} />
        </div>

        <div>

          <h2 className="text-sm font-bold">
            {title}
          </h2>

          <p className="mt-1 text-[11px] text-white/30">
            {subtitle}
          </p>

        </div>

      </div>

      {href && (
        <Link
          to={href}
          className="
            flex
            items-center
            gap-1
            text-[11px]
            font-medium
            text-[#E7AE4F]
            transition
            hover:text-white
          "
        >
          View
          <ArrowRight size={13} />
        </Link>
      )}

    </div>

    {children}

  </section>
);


// ============================================================
// MEMBERSHIP CARD
// ============================================================

const MembershipCard = ({
  label,
  value,
  icon: Icon,
}) => (
  <div
    className="
      rounded-xl
      border
      border-white/[0.06]
      bg-white/[0.02]
      p-4
    "
  >

    <div className="flex items-center justify-between">

      <div>

        <p className="text-[10px] uppercase tracking-wider text-white/30">
          {label}
        </p>

        <p className="mt-2 text-sm font-semibold capitalize">
          {value}
        </p>

      </div>

      <div
        className="
          flex
          h-9
          w-9
          items-center
          justify-center
          rounded-lg
          bg-[#E7AE4F]/10
          text-[#E7AE4F]
        "
      >
        <Icon size={16} />
      </div>

    </div>

  </div>
);


// ============================================================
// QUICK ACTION
// ============================================================

const QuickAction = ({
  title,
  description,
  href,
  icon: Icon,
}) => (
  <Link
    to={href}
    className="
      group
      flex
      items-center
      gap-4
      rounded-xl
      border
      border-white/[0.06]
      bg-white/[0.02]
      p-4
      transition-all
      hover:border-[#E7AE4F]/20
      hover:bg-[#E7AE4F]/5
    "
  >

    <div
      className="
        flex
        h-10
        w-10
        shrink-0
        items-center
        justify-center
        rounded-xl
        bg-[#E7AE4F]/10
        text-[#E7AE4F]
        transition
        group-hover:bg-[#E7AE4F]/15
      "
    >
      <Icon size={17} />
    </div>

    <div className="min-w-0 flex-1">

      <p className="text-xs font-semibold">
        {title}
      </p>

      <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-white/30">
        {description}
      </p>

    </div>

    <ChevronRight
      size={15}
      className="
        shrink-0
        text-white/20
        transition
        group-hover:translate-x-1
        group-hover:text-[#E7AE4F]
      "
    />

  </Link>
);


// ============================================================
// PROFILE STAT
// ============================================================

const ProfileStat = ({
  icon: Icon,
  label,
  value,
}) => (
  <div
    className="
      flex
      items-center
      justify-between
      rounded-xl
      border
      border-white/[0.05]
      bg-white/[0.02]
      px-4
      py-3
    "
  >

    <div className="flex items-center gap-3">

      <div
        className="
          flex
          h-8
          w-8
          items-center
          justify-center
          rounded-lg
          bg-white/[0.04]
          text-white/40
        "
      >
        <Icon size={14} />
      </div>

      <span className="text-xs text-white/40">
        {label}
      </span>

    </div>

    <span className="max-w-[150px] truncate text-xs font-semibold capitalize">
      {value}
    </span>

  </div>
);


// ============================================================
// ACTIVITY ITEM
// ============================================================

const ActivityItem = ({
  icon: Icon,
  title,
  description,
  href,
}) => (
  <Link
    to={href}
    className="
      group
      flex
      items-center
      gap-4
      rounded-xl
      px-3
      py-3
      transition
      hover:bg-white/[0.03]
    "
  >

    <div
      className="
        flex
        h-9
        w-9
        shrink-0
        items-center
        justify-center
        rounded-lg
        bg-white/[0.04]
        text-white/40
        transition
        group-hover:bg-[#E7AE4F]/10
        group-hover:text-[#E7AE4F]
      "
    >
      <Icon size={15} />
    </div>

    <div className="min-w-0 flex-1">

      <p className="text-xs font-semibold">
        {title}
      </p>

      <p className="mt-1 truncate text-[10px] text-white/30">
        {description}
      </p>

    </div>

    <ChevronRight
      size={14}
      className="
        text-white/20
        transition
        group-hover:translate-x-1
        group-hover:text-[#E7AE4F]
      "
    />

  </Link>
);


export default MemberDashboard;
