import { useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Building2,
  Lock,
  WalletCards,
  AlertCircle,
  Loader2,
  Dumbbell,
} from "lucide-react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import PublicNavbar from "../../components/public/PublicNavbar";

import api from "../../api/client";

import { useAuth } from "../../context/AuthContext";

const Payment = () => {
  const location =
    useLocation();

  const navigate =
    useNavigate();

  const {
    user,
    loading: authLoading,
  } = useAuth();

  const plan =
    location.state?.plan;

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState("telebirr");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [paymentForm, setPaymentForm] =
    useState({
      phone: "",
      transactionReference: "",
    });

  /*
  |--------------------------------------------------------------------------
  | AUTH LOADING
  |--------------------------------------------------------------------------
  */

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#080808] text-[#F5F1E8]">

        <PublicNavbar />

        <main className="flex min-h-screen items-center justify-center px-6 pt-24">

          <Loader2
            size={28}
            className="animate-spin text-[#E7AE4F]"
          />

        </main>

      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | LOGIN REQUIRED
  |--------------------------------------------------------------------------
  */

  if (!user) {
    return (
      <div className="min-h-screen bg-[#080808] text-[#F5F1E8]">

        <PublicNavbar />

        <main className="flex min-h-screen items-center justify-center px-6 pt-24">

          <div className="w-full max-w-lg border border-white/[0.08] bg-[#101010] p-8 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#E7AE4F]/30 bg-[#E7AE4F]/[0.06]">

              <ShieldCheck
                size={24}
                className="text-[#E7AE4F]"
              />

            </div>

            <h1 className="mt-6 font-serif text-3xl">
              Login required
            </h1>

            <p className="mt-3 text-sm leading-7 text-white/40">
              Please sign in to your Dynamics Gym account
              before purchasing a membership.
            </p>

            <Link
              to="/login"
              state={{
                from: "/membership",
              }}
              className="mt-7 inline-flex items-center gap-3 bg-[#E7AE4F] px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-[#F2BD62]"
            >
              Sign In

              <ArrowRight size={16} />

            </Link>

          </div>

        </main>

      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | NO PLAN
  |--------------------------------------------------------------------------
  */

  if (!plan) {
    return (
      <div className="min-h-screen bg-[#080808] text-[#F5F1E8]">

        <PublicNavbar />

        <main className="flex min-h-screen items-center justify-center px-6 pt-24">

          <div className="w-full max-w-lg border border-white/[0.08] bg-[#101010] p-8 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#E7AE4F]/30 bg-[#E7AE4F]/[0.06]">

              <AlertCircle
                size={24}
                className="text-[#E7AE4F]"
              />

            </div>

            <h1 className="mt-6 font-serif text-3xl">
              No membership selected
            </h1>

            <p className="mt-3 text-sm leading-7 text-white/40">
              Please select a membership plan before
              continuing to payment.
            </p>

            <Link
              to="/membership"
              className="mt-7 inline-flex items-center gap-3 bg-[#E7AE4F] px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-[#F2BD62]"
            >
              Choose Membership

              <ArrowRight size={16} />

            </Link>

          </div>

        </main>

      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | PLAN ID
  |--------------------------------------------------------------------------
  */

  const planId =
    plan._id ||
    plan.id;

  /*
  |--------------------------------------------------------------------------
  | FORM CHANGE
  |--------------------------------------------------------------------------
  */

  const handleChange = (
    e
  ) => {
    const {
      name,
      value,
    } = e.target;

    setPaymentForm(
      (prev) => ({
        ...prev,
        [name]: value,
      })
    );

    if (error) {
      setError("");
    }
  };

  /*
  |--------------------------------------------------------------------------
  | VALIDATE
  |--------------------------------------------------------------------------
  */

  const validatePayment =
    () => {
      if (!planId) {
        setError(
          "Membership plan ID is missing."
        );

        return false;
      }

      if (
        paymentMethod ===
          "telebirr" ||
        paymentMethod ===
          "mobile_money"
      ) {
        if (
          !paymentForm.phone.trim()
        ) {
          setError(
            "Please enter the phone number used for payment."
          );

          return false;
        }
      }

      if (
        paymentMethod ===
        "bank"
      ) {
        if (
          !paymentForm
            .transactionReference
            .trim()
        ) {
          setError(
            "Please enter your bank transaction reference."
          );

          return false;
        }
      }

      return true;
    };

  /*
  |--------------------------------------------------------------------------
  | PAYMENT
  |--------------------------------------------------------------------------
  */

  const handlePayment =
    async (e) => {
      e.preventDefault();

      setError("");

      if (
        !validatePayment()
      ) {
        return;
      }

      try {
        setLoading(true);

        /*
        |--------------------------------------------------------------------------
        | IMPORTANT
        |--------------------------------------------------------------------------
        | We intentionally DO NOT send memberId.
        |
        | Backend gets member from:
        |
        | req.user._id
        |--------------------------------------------------------------------------
        */

        const payload = {
          planId,

          amount:
            Number(
              plan.price
            ),

          paymentMethod,

          phone:
            paymentForm.phone.trim() ||
            undefined,

          transactionReference:
            paymentForm
              .transactionReference
              .trim() ||
            undefined,
        };

        console.log(
          "PAYMENT PAYLOAD:",
          payload
        );

        const response =
          await api.post(
            "/payments",
            payload
          );

        console.log(
          "PAYMENT RESPONSE:",
          response.data
        );

        const data =
          response.data;

        if (!data?.success) {
          throw new Error(
            data?.message ||
              "Payment could not be completed."
          );
        }

        /*
        |--------------------------------------------------------------------------
        | SUCCESS
        |--------------------------------------------------------------------------
        */

        navigate(
          "/payment-success",
          {
            state: {
              plan,

              payment:
                data?.data
                  ?.payment ||
                data?.payment ||
                data?.data,
            },

            replace: true,
          }
        );
      } catch (err) {
        console.error(
          "Payment error:",
          err
        );

        const message =
          err?.response?.data
            ?.message ||
          err?.message ||
          "Unable to process your payment.";

        setError(
          message
        );
      } finally {
        setLoading(false);
      }
    };

  /*
  |--------------------------------------------------------------------------
  | PAYMENT METHODS
  |--------------------------------------------------------------------------
  */

  const methods = [
    {
      id: "telebirr",
      title: "Telebirr",
      description:
        "Pay securely using your Telebirr account.",
      icon: Smartphone,
    },

    {
      id: "bank",
      title: "Bank Transfer",
      description:
        "Pay through a supported Ethiopian bank.",
      icon: Building2,
    },

    {
      id: "card",
      title: "Debit / Credit Card",
      description:
        "Pay using your Visa or Mastercard.",
      icon: CreditCard,
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#080808] text-[#F5F1E8]">

      <PublicNavbar />

      <main className="relative min-h-screen pt-24">

        <div
          className="absolute inset-0 bg-cover bg-center opacity-[0.08]"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2200&q=85')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#080808]/70 via-[#080808]/95 to-[#080808]" />

        <div className="relative mx-auto max-w-[1200px] px-6 py-14 sm:px-10 lg:px-16 lg:py-20">

          <div className="mx-auto max-w-3xl text-center">

            <div className="mb-5 flex items-center justify-center gap-3">

              <span className="h-px w-8 bg-[#E7AE4F]" />

              <span className="text-[10px] uppercase tracking-[0.4em] text-[#E7AE4F]">
                Secure Checkout
              </span>

              <span className="h-px w-8 bg-[#E7AE4F]" />

            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl">

              Complete your

              <span className="italic text-[#E7AE4F]">
                {" "}membership.
              </span>

            </h1>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/40 sm:text-base">
              Review your membership and complete your
              payment securely.
            </p>

          </div>

          <div className="mt-14 grid gap-7 lg:grid-cols-[0.85fr_1.15fr]">

            {/* ORDER SUMMARY */}

            <div className="h-fit border border-white/[0.08] bg-[#101010]/95">

              <div className="border-b border-white/[0.07] p-6 sm:p-7">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center border border-[#E7AE4F]/30 bg-[#E7AE4F]/[0.07]">

                    <Dumbbell
                      size={18}
                      className="text-[#E7AE4F]"
                    />

                  </div>

                  <div>

                    <p className="text-[9px] uppercase tracking-[0.25em] text-[#E7AE4F]">
                      Your Membership
                    </p>

                    <h2 className="mt-1 font-serif text-xl">
                      {plan.name}
                    </h2>

                  </div>

                </div>

              </div>

              <div className="p-6 sm:p-7">

                <div className="flex items-end justify-between">

                  <span className="text-sm text-white/35">
                    Membership
                  </span>

                  <div>

                    <span className="font-serif text-3xl">
                      {Number(
                        plan.price
                      ).toLocaleString()}
                    </span>

                    <span className="ml-1 text-xs text-white/30">
                      {plan.currency ||
                        "ETB"}
                    </span>

                  </div>

                </div>

                <div className="my-7 h-px bg-white/[0.07]" />

                <p className="mb-4 text-[9px] uppercase tracking-[0.25em] text-white/25">
                  Included
                </p>

                <div className="space-y-3">

                  {(
                    plan.features ||
                    []
                  ).map(
                    (
                      feature,
                      index
                    ) => (

                      <div
                        key={`${feature}-${index}`}
                        className="flex items-center gap-3"
                      >

                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E7AE4F]/10">

                          <Check
                            size={11}
                            className="text-[#E7AE4F]"
                          />

                        </div>

                        <span className="text-sm text-white/50">
                          {feature}
                        </span>

                      </div>

                    )
                  )}

                </div>

                <div className="mt-8 border border-[#E7AE4F]/20 bg-[#E7AE4F]/[0.035] p-5">

                  <div className="flex items-center justify-between">

                    <span className="text-sm text-white/45">
                      Total due today
                    </span>

                    <div>

                      <span className="font-serif text-2xl text-[#E7AE4F]">
                        {Number(
                          plan.price
                        ).toLocaleString()}
                      </span>

                      <span className="ml-1 text-xs text-[#E7AE4F]/50">
                        {plan.currency ||
                          "ETB"}
                      </span>

                    </div>

                  </div>

                </div>

              </div>

            </div>

            {/* PAYMENT FORM */}

            <form
              onSubmit={
                handlePayment
              }
              className="border border-white/[0.08] bg-[#101010]/95"
            >

              <div className="border-b border-white/[0.07] p-6 sm:p-7">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center border border-white/[0.08] bg-white/[0.025]">

                    <WalletCards
                      size={18}
                      className="text-[#E7AE4F]"
                    />

                  </div>

                  <div>

                    <p className="text-[9px] uppercase tracking-[0.25em] text-white/25">
                      Payment
                    </p>

                    <h2 className="mt-1 font-serif text-xl">
                      Choose payment method
                    </h2>

                  </div>

                </div>

              </div>

              <div className="p-6 sm:p-8">

                {error && (
                  <div className="mb-6 flex items-start gap-3 border border-red-500/20 bg-red-500/[0.06] p-4">

                    <AlertCircle
                      size={17}
                      className="mt-0.5 shrink-0 text-red-400"
                    />

                    <p className="text-sm leading-6 text-red-300">
                      {error}
                    </p>

                  </div>
                )}

                <div className="space-y-3">

                  {methods.map(
                    (method) => {

                      const Icon =
                        method.icon;

                      const active =
                        paymentMethod ===
                        method.id;

                      return (
                        <button
                          key={
                            method.id
                          }
                          type="button"
                          onClick={() => {
                            setPaymentMethod(
                              method.id
                            );

                            setError(
                              ""
                            );
                          }}
                          className={`flex w-full items-center gap-4 border p-4 text-left transition ${
                            active
                              ? "border-[#E7AE4F]/60 bg-[#E7AE4F]/[0.05]"
                              : "border-white/[0.08] bg-white/[0.015] hover:border-white/[0.16]"
                          }`}
                        >

                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center border ${
                              active
                                ? "border-[#E7AE4F]/30 bg-[#E7AE4F]/10"
                                : "border-white/[0.08]"
                            }`}
                          >

                            <Icon
                              size={19}
                              className={
                                active
                                  ? "text-[#E7AE4F]"
                                  : "text-white/35"
                              }
                            />

                          </div>

                          <div className="flex-1">

                            <h3 className="text-sm font-semibold text-white/80">
                              {method.title}
                            </h3>

                            <p className="mt-1 text-xs text-white/30">
                              {method.description}
                            </p>

                          </div>

                          <div
                            className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                              active
                                ? "border-[#E7AE4F] bg-[#E7AE4F]"
                                : "border-white/[0.15]"
                            }`}
                          >

                            {active && (
                              <Check
                                size={12}
                                className="text-black"
                              />
                            )}

                          </div>

                        </button>
                      );
                    }
                  )}

                </div>

                {paymentMethod ===
                  "telebirr" && (
                  <div className="mt-7">

                    <label className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-white/45">
                      Telebirr Phone Number
                    </label>

                    <div className="relative">

                      <Smartphone
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
                      />

                      <input
                        type="tel"
                        name="phone"
                        value={
                          paymentForm.phone
                        }
                        onChange={
                          handleChange
                        }
                        placeholder="+251 9XX XXX XXX"
                        className="w-full border border-white/[0.09] bg-white/[0.025] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#E7AE4F]/50"
                      />

                    </div>

                    <p className="mt-2 text-xs leading-5 text-white/25">
                      Use the phone number registered
                      with your Telebirr account.
                    </p>

                  </div>
                )}

                {paymentMethod ===
                  "bank" && (
                  <div className="mt-7">

                    <div className="border border-[#E7AE4F]/15 bg-[#E7AE4F]/[0.03] p-5">

                      <div className="flex gap-3">

                        <Building2
                          size={18}
                          className="mt-0.5 text-[#E7AE4F]"
                        />

                        <div>

                          <h3 className="text-sm font-semibold">
                            Bank Transfer
                          </h3>

                          <p className="mt-2 text-xs leading-6 text-white/35">
                            Transfer the membership amount
                            to the Dynamics Gym bank account,
                            then enter your transaction
                            reference below.
                          </p>

                        </div>

                      </div>

                    </div>

                    <div className="mt-5">

                      <label className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-white/45">
                        Transaction Reference
                      </label>

                      <input
                        type="text"
                        name="transactionReference"
                        value={
                          paymentForm.transactionReference
                        }
                        onChange={
                          handleChange
                        }
                        placeholder="Enter transaction reference"
                        className="w-full border border-white/[0.09] bg-white/[0.025] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#E7AE4F]/50"
                      />

                    </div>

                  </div>
                )}

                {paymentMethod ===
                  "card" && (
                  <div className="mt-7">

                    <div className="border border-[#E7AE4F]/15 bg-[#E7AE4F]/[0.03] p-5">

                      <div className="flex gap-3">

                        <CreditCard
                          size={18}
                          className="mt-0.5 text-[#E7AE4F]"
                        />

                        <div>

                          <h3 className="text-sm font-semibold">
                            Card Payment
                          </h3>

                          <p className="mt-2 text-xs leading-6 text-white/35">
                            Card payments will be processed
                            through the configured payment
                            gateway.
                          </p>

                        </div>

                      </div>

                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-4">

                      <PaymentPlaceholder
                        label="Card Number"
                        placeholder="•••• •••• •••• ••••"
                      />

                      <PaymentPlaceholder
                        label="Cardholder Name"
                        placeholder="Full name"
                      />

                      <PaymentPlaceholder
                        label="Expiry"
                        placeholder="MM / YY"
                      />

                      <PaymentPlaceholder
                        label="CVV"
                        placeholder="•••"
                      />

                    </div>

                  </div>
                )}

                <div className="mt-8 flex items-start gap-3 border-t border-white/[0.07] pt-6">

                  <Lock
                    size={16}
                    className="mt-0.5 shrink-0 text-[#E7AE4F]"
                  />

                  <p className="text-xs leading-5 text-white/25">
                    Your payment information is handled
                    securely. Dynamics Gym does not store
                    sensitive card information.
                  </p>

                </div>

                <button
                  type="submit"
                  disabled={
                    loading
                  }
                  className="group mt-7 flex w-full items-center justify-center gap-3 bg-[#E7AE4F] py-4 text-sm font-semibold text-black transition hover:bg-[#F2BD62] disabled:cursor-not-allowed disabled:opacity-50"
                >

                  {loading ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />

                      Processing Payment...
                    </>
                  ) : (
                    <>
                      Pay{" "}
                      {Number(
                        plan.price
                      ).toLocaleString()}{" "}
                      {plan.currency ||
                        "ETB"}

                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />

                    </>
                  )}

                </button>

              </div>

            </form>

          </div>

          <div className="mt-9 text-center">

            <Link
              to="/membership"
              className="inline-flex items-center gap-2 text-sm text-white/35 transition hover:text-white"
            >

              <ArrowLeft size={15} />

              Change Membership

            </Link>

          </div>

        </div>

      </main>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| PAYMENT PLACEHOLDER
|--------------------------------------------------------------------------
*/

const PaymentPlaceholder = ({
  label,
  placeholder,
}) => {
  return (
    <div>

      <label className="mb-2 block text-[10px] uppercase tracking-[0.15em] text-white/35">
        {label}
      </label>

      <input
        type="text"
        placeholder={placeholder}
        disabled
        className="w-full border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-sm text-white/30 outline-none placeholder:text-white/15"
      />

    </div>
  );
};

export default Payment;