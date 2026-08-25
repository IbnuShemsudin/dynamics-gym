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
      notes: "",
    });

  const [proofImage, setProofImage] = useState("");
  const [proofName, setProofName] = useState("");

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

      const memberId =
        user?.memberId ||
        localStorage.getItem("memberId");

      if (!memberId || user?.role !== "member") {
        setError(
          "Only a registered member can purchase a membership. Please log in with a member account."
        );

        return false;
      }

      if (
        paymentMethod === "telebirr" ||
        paymentMethod === "cbe_birr"
      ) {
        if (!paymentForm.phone.trim()) {
          setError(
            "Please enter the phone number used for payment."
          );

          return false;
        }
      }

      if (
        paymentMethod === "other" &&
        !paymentForm.transactionReference.trim()
      ) {
        setError(
          "Please enter the payment reference or transaction ID for this payment method."
        );

        return false;
      }

      if (!proofImage.trim()) {
        setError(
          "Please upload a screenshot of your payment confirmation."
        );

        return false;
      }

      return true;
    };

  /*
  |--------------------------------------------------------------------------
  | PAYMENT
  |--------------------------------------------------------------------------
  */

  const compressImage = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const img = new Image();

        img.onload = () => {
          const maxWidth = 1400;
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));

          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          resolve(canvas.toDataURL("image/jpeg", 0.7));
        };

        img.onerror = () => reject(new Error("Unable to read image."));
        img.src = String(reader.result || "");
      };

      reader.onerror = () => reject(new Error("Unable to process the selected image."));
      reader.readAsDataURL(file);
    });
  };

  const handleProofChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      setProofImage("");
      setProofName("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image screenshot.");
      return;
    }

    try {
      const compressedImage = await compressImage(file);
      setProofImage(compressedImage);
      setProofName(file.name);
      setError("");
    } catch (err) {
      console.error("Image compression error:", err);
      setError("Unable to process the screenshot. Please choose a smaller image.");
    }
  };

  const handlePayment =
    async (e) => {
      e.preventDefault();

      setError("");

      if (!validatePayment()) {
        return;
      }

      try {
        setLoading(true);

        const memberId =
          user?.memberId ||
          localStorage.getItem("memberId");

        if (!memberId || user?.role !== "member") {
          throw new Error(
            "Only a registered member can pay for a membership. Please log in with a member account."
          );
        }

        const subscriptionResponse = await api.post(
          "/subscriptions",
          {
            memberId,
            planId,
            notes: "Member self-service enrollment",
          }
        );

        const subscriptionData =
          subscriptionResponse?.data?.data ||
          subscriptionResponse?.data ||
          {};

        const subscriptionId =
          subscriptionData?.subscription?._id ||
          subscriptionData?._id ||
          subscriptionData?.data?.subscription?._id;

        if (!subscriptionId) {
          throw new Error(
            "Unable to create the membership subscription."
          );
        }

        const paymentPayload = {
          memberId,
          subscriptionId,
          amount: Number(plan.price),
          method: paymentMethod,
          reference:
            paymentForm.transactionReference.trim() ||
            paymentForm.phone.trim() ||
            "",
          notes: paymentForm.notes.trim(),
          proofImage,
        };

        const response = await api.post(
          "/payments/submit",
          paymentPayload
        );

        const data = response.data;

        if (!data?.success) {
          throw new Error(
            data?.message ||
              "Payment could not be submitted for approval."
          );
        }

        navigate("/member-dashboard", {
          replace: true,
          state: {
            successMessage:
              "Your membership payment has been submitted successfully and is waiting for admin approval.",
          },
        });
      } catch (err) {
        console.error(
          "Payment error:",
          err
        );

        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Unable to process your payment.";

        setError(message);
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
      id: "cbe_birr",
      title: "CBE Birr",
      description:
        "Send payment via the CBE Birr mobile wallet.",
      icon: Building2,
    },

    {
      id: "other",
      title: "Other",
      description:
        "Use another supported payment method and upload proof.",
      icon: WalletCards,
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

                {(paymentMethod === "telebirr" || paymentMethod === "cbe_birr") && (
                  <div className="mt-7">

                    <label className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-white/45">
                      {paymentMethod === "telebirr" ? "Telebirr" : "CBE Birr"} Phone Number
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
                      Use the phone number registered with your {paymentMethod === "telebirr" ? "Telebirr" : "CBE Birr"} wallet.
                    </p>

                  </div>
                )}

                {paymentMethod === "other" && (
                  <div className="mt-7">

                    <div className="border border-[#E7AE4F]/15 bg-[#E7AE4F]/[0.03] p-5">

                      <div className="flex gap-3">

                        <WalletCards
                          size={18}
                          className="mt-0.5 text-[#E7AE4F]"
                        />

                        <div>

                          <h3 className="text-sm font-semibold">
                            Other Payment Method
                          </h3>

                          <p className="mt-2 text-xs leading-6 text-white/35">
                            Enter the payment reference you used and upload a screenshot of the confirmation.
                          </p>

                        </div>

                      </div>

                    </div>

                    <div className="mt-5">

                      <label className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-white/45">
                        Payment Reference / Transaction ID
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
                        placeholder="Enter payment reference"
                        className="w-full border border-white/[0.09] bg-white/[0.025] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#E7AE4F]/50"
                      />

                    </div>

                  </div>
                )}

                <div className="mt-7">
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-white/45">
                    Payment Screenshot
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProofChange}
                    className="w-full rounded-lg border border-dashed border-white/[0.12] bg-white/[0.02] p-3 text-sm text-white/60 file:mr-4 file:rounded-md file:border-0 file:bg-[#E7AE4F] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-black"
                  />

                  {proofName && (
                    <p className="mt-2 text-xs text-[#E7AE4F]">
                      Selected file: {proofName}
                    </p>
                  )}
                </div>

                <div className="mt-7">
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-white/45">
                    Notes (optional)
                  </label>

                  <textarea
                    name="notes"
                    rows={3}
                    value={paymentForm.notes}
                    onChange={handleChange}
                    placeholder="Add any payment notes for the admin review"
                    className="w-full resize-none border border-white/[0.09] bg-white/[0.025] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#E7AE4F]/50"
                  />
                </div>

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