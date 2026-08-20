import { useEffect, useState } from "react";

import {
  ArrowRight,
  ArrowLeft,
  Check,
  Crown,
  Dumbbell,
  ShieldCheck,
  Sparkles,
  Zap,
  Clock,
  Users,
  X,
  AlertCircle,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import PublicNavbar from "../../components/public/PublicNavbar";

import api from "../../api/client";

const Membership = () => {
  const navigate = useNavigate();

  const [plans, setPlans] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [selecting, setSelecting] =
    useState(null);

  const [error, setError] =
    useState("");

  /*
  |--------------------------------------------------------------------------
  | LOAD REAL MEMBERSHIP PLANS
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const loadPlans = async () => {
      try {
        setLoading(true);
        setError("");

        /*
        |--------------------------------------------------------------------------
        | IMPORTANT
        |--------------------------------------------------------------------------
        | This must return actual MongoDB MembershipPlan documents.
        */

        const response =
          await api.get(
            "/membership-plans"
          );

        console.log(
          "MEMBERSHIP PLANS RESPONSE:",
          response.data
        );

        if (
          !response.data?.success
        ) {
          throw new Error(
            response.data?.message ||
              "Unable to load membership plans."
          );
        }

        const receivedPlans =
          response.data?.data
            ?.plans ||
          response.data?.data ||
          [];

        if (
          !Array.isArray(
            receivedPlans
          )
        ) {
          throw new Error(
            "Invalid membership plans response."
          );
        }

        setPlans(
          receivedPlans
        );
      } catch (err) {
        console.error(
          "Membership plans error:",
          err
        );

        setPlans([]);

        setError(
          err.response?.data
            ?.message ||
            err.message ||
            "Unable to load membership plans."
        );
      } finally {
        setLoading(false);
      }
    };

    loadPlans();
  }, []);

  /*
  |--------------------------------------------------------------------------
  | SELECT PLAN
  |--------------------------------------------------------------------------
  */

  const handleSelectPlan = (
    plan
  ) => {
    try {
      const planId =
        plan?._id ||
        plan?.id;

      /*
      |--------------------------------------------------------------------------
      | Validate MongoDB ID
      |--------------------------------------------------------------------------
      */

      if (!planId) {
        setError(
          "This membership plan does not have a valid ID."
        );

        return;
      }

      setSelecting(planId);
      setError("");

      console.log(
        "SELECTED MEMBERSHIP PLAN:",
        plan
      );

      /*
      |--------------------------------------------------------------------------
      | Go directly to payment
      |--------------------------------------------------------------------------
      */

      navigate(
        "/payment",
        {
          state: {
            plan,
          },
        }
      );
    } catch (err) {
      console.error(
        "Plan selection error:",
        err
      );

      setError(
        "Unable to continue with this membership. Please try again."
      );

      setSelecting(null);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#080808] text-[#F5F1E8]">
      <PublicNavbar />

      <main className="relative pt-24">
        <section className="relative overflow-hidden px-6 py-24 sm:px-10 lg:px-16 lg:py-32">

          <div
            className="absolute inset-0 bg-cover bg-center opacity-[0.14]"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=2200&q=85')",
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#080808]/60 via-[#080808]/85 to-[#080808]" />

          <div className="relative mx-auto max-w-[1250px]">

            <div className="mx-auto max-w-3xl text-center">

              <div className="mb-6 flex items-center justify-center gap-3">

                <span className="h-px w-9 bg-[#E7AE4F]" />

                <span className="text-[10px] uppercase tracking-[0.4em] text-[#E7AE4F]">
                  Dynamics Membership
                </span>

                <span className="h-px w-9 bg-[#E7AE4F]" />

              </div>

              <h1 className="font-serif text-5xl leading-[0.95] sm:text-6xl lg:text-8xl">
                Choose your
                <br />

                <span className="italic text-[#E7AE4F]">
                  standard.
                </span>
              </h1>

              <p className="mx-auto mt-7 max-w-2xl text-sm leading-7 text-white/45 sm:text-base">
                Choose the membership designed around your goals,
                your training style and the level of support you want.
              </p>

            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">

              <TrustItem
                icon={ShieldCheck}
                text="Secure Membership"
              />

              <TrustItem
                icon={Clock}
                text="Flexible Plans"
              />

              <TrustItem
                icon={Users}
                text="Member First"
              />

            </div>

          </div>
        </section>

        {error && (
          <div className="mx-auto max-w-[1100px] px-6">

            <div className="flex items-center justify-center gap-3 border border-red-500/20 bg-red-500/[0.05] px-5 py-4 text-center text-sm text-red-300">

              <AlertCircle size={16} />

              {error}

            </div>

          </div>
        )}

        <section
          id="plans"
          className="px-6 py-20 sm:px-10 lg:px-16 lg:py-28"
        >

          <div className="mx-auto max-w-[1200px]">

            {loading ? (
              <LoadingPlans />
            ) : plans.length === 0 ? (

              <div className="border border-white/[0.08] bg-white/[0.02] p-12 text-center">

                <Dumbbell
                  size={30}
                  className="mx-auto text-[#E7AE4F]"
                />

                <h2 className="mt-5 font-serif text-3xl">
                  No memberships available
                </h2>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/35">
                  There are currently no active membership plans.
                  Please contact Dynamics Gym.
                </p>

              </div>

            ) : (

              <div className="grid gap-5 lg:grid-cols-3">

                {plans.map(
                  (plan) => (
                    <MembershipPlan
                      key={
                        plan._id ||
                        plan.id ||
                        plan.name
                      }
                      plan={plan}
                      selecting={selecting}
                      onSelect={
                        handleSelectPlan
                      }
                    />
                  )
                )}

              </div>

            )}

          </div>

        </section>

        <section className="border-y border-white/[0.07] px-6 py-24 sm:px-10 lg:px-16">

          <div className="mx-auto max-w-[1100px]">

            <div className="grid gap-14 lg:grid-cols-2 lg:items-center">

              <div>

                <div className="mb-5 flex items-center gap-3">

                  <span className="h-px w-8 bg-[#E7AE4F]" />

                  <span className="text-[10px] uppercase tracking-[0.35em] text-[#E7AE4F]">
                    Why Dynamics
                  </span>

                </div>

                <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
                  Your membership
                  <br />

                  <span className="italic text-[#E7AE4F]">
                    should mean more.
                  </span>
                </h2>

                <p className="mt-6 max-w-lg text-sm leading-7 text-white/40">
                  Dynamics is more than access to equipment.
                  It is an environment designed to make
                  consistency easier and progress inevitable.
                </p>

              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                <FeatureBox
                  icon={Dumbbell}
                  title="Premium Equipment"
                  text="Train with modern equipment built for serious performance."
                />

                <FeatureBox
                  icon={ShieldCheck}
                  title="Secure Access"
                  text="Your account, membership and payment information stay protected."
                />

                <FeatureBox
                  icon={Users}
                  title="Community"
                  text="Train alongside people who are serious about improving."
                />

                <FeatureBox
                  icon={Sparkles}
                  title="Better Experience"
                  text="A clean, focused and premium environment for every session."
                />

              </div>

            </div>

          </div>

        </section>

        <section className="px-6 py-24 sm:px-10 lg:px-16">

          <div className="mx-auto max-w-[900px]">

            <div className="mb-12 text-center">

              <div className="text-[10px] uppercase tracking-[0.35em] text-[#E7AE4F]">
                Membership FAQ
              </div>

              <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
                Questions?
              </h2>

            </div>

            <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">

              <FAQ
                question="When does my membership start?"
                answer="Your membership begins after your payment has been successfully verified and your subscription has been activated."
              />

              <FAQ
                question="Can I change my membership?"
                answer="Yes. Membership upgrades and changes can be handled through your member account or with the Dynamics team."
              />

              <FAQ
                question="How do I pay?"
                answer="After selecting a membership, you will continue to payment where the available payment methods will be displayed."
              />

              <FAQ
                question="Can I cancel my membership?"
                answer="Cancellation policies depend on the membership plan and the terms provided during checkout."
              />

            </div>

          </div>

        </section>

        <section className="px-6 pb-28 sm:px-10 lg:px-16">

          <div className="relative mx-auto max-w-[1100px] overflow-hidden border border-[#E7AE4F]/20 bg-[#E7AE4F]/[0.035] px-7 py-16 text-center sm:px-12">

            <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-[#E7AE4F]/60 to-transparent" />

            <Sparkles
              size={24}
              className="mx-auto text-[#E7AE4F]"
            />

            <h2 className="mt-6 font-serif text-4xl sm:text-5xl">
              Your strongest version
              <br />

              <span className="italic text-[#E7AE4F]">
                starts with a decision.
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/40">
              Choose your membership and take the next step
              toward becoming the person you want to be.
            </p>

            <a
              href="#plans"
              className="mt-8 inline-flex items-center gap-3 bg-[#E7AE4F] px-8 py-4 text-sm font-semibold text-black transition hover:bg-[#F2BD62]"
            >
              View Memberships

              <ArrowRight size={17} />
            </a>

          </div>

        </section>

        <footer className="border-t border-white/[0.07] px-6 sm:px-10 lg:px-16">

          <div className="mx-auto flex max-w-[1200px] flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">

            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-white/40 transition hover:text-white"
            >
              <ArrowLeft size={15} />
              Back to Dynamics
            </Link>

            <p className="text-xs text-white/20">
              © {new Date().getFullYear()} Dynamics Gym
            </p>

          </div>

        </footer>

      </main>
    </div>
  );
};

/*
|--------------------------------------------------------------------------
| MEMBERSHIP PLAN CARD
|--------------------------------------------------------------------------
*/

const MembershipPlan = ({
  plan,
  selecting,
  onSelect,
}) => {
  const Icon =
    plan.icon || Dumbbell;

  const features =
    Array.isArray(
      plan.features
    )
      ? plan.features
      : [];

  const planId =
    plan._id ||
    plan.id;

  const featured =
    plan.popular ||
    plan.featured ||
    plan.name
      ?.toLowerCase()
      === "performance";

  const durationLabel =
    plan.durationLabel ||
    plan.durationUnit ||
    "month";

  return (
    <div
      className={`group relative flex flex-col border transition duration-500 ${
        featured
          ? "border-[#E7AE4F]/60 bg-[#E7AE4F]/[0.045]"
          : "border-white/[0.09] bg-white/[0.02] hover:border-white/[0.18]"
      }`}
    >

      {featured && (
        <div className="absolute right-0 top-0 bg-[#E7AE4F] px-4 py-2 text-[9px] font-bold tracking-[0.2em] text-black">
          MOST POPULAR
        </div>
      )}

      <div className="p-7 sm:p-8">

        <div className="mb-8 flex items-center justify-between">

          <div className="flex h-11 w-11 items-center justify-center border border-[#E7AE4F]/25 bg-[#E7AE4F]/[0.06]">

            <Icon
              size={20}
              className="text-[#E7AE4F]"
            />

          </div>

          <span className="text-[9px] uppercase tracking-[0.25em] text-white/25">
            {featured
              ? "Recommended"
              : "Membership"}
          </span>

        </div>

        <h3 className="font-serif text-3xl">
          {plan.name}
        </h3>

        <p className="mt-4 min-h-[70px] text-sm leading-6 text-white/40">
          {plan.description}
        </p>

        <div className="mt-7 flex items-end gap-2">

          <span className="font-serif text-4xl">
            {Number(
              plan.price || 0
            ).toLocaleString()}
          </span>

          <span className="mb-1 text-xs text-white/30">
            {plan.currency ||
              "ETB"}{" "}
            / {durationLabel}
          </span>

        </div>

      </div>

      <div className="mx-7 border-t border-white/[0.07]" />

      <div className="flex-1 p-7 sm:p-8">

        <p className="mb-5 text-[9px] uppercase tracking-[0.25em] text-white/25">
          Included
        </p>

        <div className="space-y-4">

          {features.map(
            (
              feature,
              index
            ) => (

              <div
                key={`${planId}-${index}`}
                className="flex items-start gap-3"
              >

                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E7AE4F]/10">

                  <Check
                    size={12}
                    className="text-[#E7AE4F]"
                  />

                </div>

                <span className="text-sm leading-5 text-white/55">
                  {feature}
                </span>

              </div>

            )
          )}

        </div>

      </div>

      <div className="p-7 pt-0 sm:p-8 sm:pt-0">

        <button
          type="button"
          disabled={
            selecting === planId
          }
          onClick={() =>
            onSelect(plan)
          }
          className={`group flex w-full items-center justify-center gap-3 py-4 text-sm font-semibold transition ${
            featured
              ? "bg-[#E7AE4F] text-black hover:bg-[#F2BD62]"
              : "border border-white/[0.12] text-white hover:border-[#E7AE4F]/50 hover:text-[#E7AE4F]"
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >

          {selecting ===
          planId
            ? "Preparing..."
            : `Choose ${plan.name}`}

          {selecting !==
            planId && (
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          )}

        </button>

      </div>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| TRUST ITEM
|--------------------------------------------------------------------------
*/

const TrustItem = ({
  icon: Icon,
  text,
}) => {
  return (
    <div className="flex items-center gap-2 text-xs text-white/35">

      <Icon
        size={15}
        className="text-[#E7AE4F]"
      />

      {text}

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| FEATURE BOX
|--------------------------------------------------------------------------
*/

const FeatureBox = ({
  icon: Icon,
  title,
  text,
}) => {
  return (
    <div className="border border-white/[0.08] bg-white/[0.02] p-6 transition hover:border-[#E7AE4F]/30">

      <Icon
        size={20}
        className="text-[#E7AE4F]"
      />

      <h3 className="mt-5 text-sm font-semibold">
        {title}
      </h3>

      <p className="mt-2 text-xs leading-6 text-white/35">
        {text}
      </p>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| FAQ
|--------------------------------------------------------------------------
*/

const FAQ = ({
  question,
  answer,
}) => {
  const [open, setOpen] =
    useState(false);

  return (
    <div className="py-6">

      <button
        type="button"
        onClick={() =>
          setOpen(
            (prev) => !prev
          )
        }
        className="flex w-full items-center justify-between gap-6 text-left"
      >

        <span className="text-sm font-medium text-white/75">
          {question}
        </span>

        <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/[0.08] text-white/40">

          {open ? (
            <X size={13} />
          ) : (
            <ArrowRight
              size={13}
              className="rotate-90"
            />
          )}

        </span>

      </button>

      {open && (
        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/35">
          {answer}
        </p>
      )}

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| LOADING
|--------------------------------------------------------------------------
*/

const LoadingPlans = () => {
  return (
    <div className="grid gap-5 lg:grid-cols-3">

      {[1, 2, 3].map(
        (item) => (
          <div
            key={item}
            className="h-[580px] animate-pulse border border-white/[0.07] bg-white/[0.025]"
          />
        )
      )}

    </div>
  );
};

export default Membership;