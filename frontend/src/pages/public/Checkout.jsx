import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Dumbbell,
  Lock,
  ShieldCheck,
  User,
  Mail,
  Phone,
  CalendarDays,
  Tag,
  X,
} from "lucide-react";
import PublicNavbar from "../../components/public/PublicNavbar";

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  /*
   * ------------------------------------------------------------
   * MEMBERSHIP DATA
   * ------------------------------------------------------------
   *
   * Expected navigation from Membership.jsx:
   *
   * navigate("/checkout", {
   *   state: {
   *     membership: selectedMembership
   *   }
   * });
   *
   */

  const membership = location.state?.membership;

  /*
   * ------------------------------------------------------------
   * REGISTERED USER DATA
   * ------------------------------------------------------------
   */

  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  /*
   * ------------------------------------------------------------
   * FORM
   * ------------------------------------------------------------
   */

  const [form, setForm] = useState({
    firstName: storedUser?.firstName || "",
    lastName: storedUser?.lastName || "",
    email: storedUser?.email || "",
    phone: storedUser?.phone || "",
    promoCode: "",
  });

  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /*
   * ------------------------------------------------------------
   * FALLBACK MEMBERSHIP
   * ------------------------------------------------------------
   *
   * This prevents the page from crashing if someone visits
   * /checkout directly.
   */

  const selectedMembership = membership || {
    _id: "default",
    id: "default",
    name: "Dynamics Membership",
    price: 0,
    duration: 1,
    durationUnit: "month",
    description: "Premium Dynamics Gym membership",
    features: [
      "Gym access",
      "Modern equipment",
      "Member dashboard",
    ],
  };

  /*
   * ------------------------------------------------------------
   * NORMALIZE PRICE
   * ------------------------------------------------------------
   */

  const price = Number(
    selectedMembership.price ||
      selectedMembership.amount ||
      selectedMembership.monthlyPrice ||
      0
  );

  const discount = promoApplied
    ? Math.round(price * 0.1)
    : 0;

  const subtotal = price;

  const total = Math.max(
    0,
    subtotal - discount
  );

  /*
   * ------------------------------------------------------------
   * MEMBERSHIP HELPERS
   * ------------------------------------------------------------
   */

  const membershipName =
    selectedMembership.name ||
    selectedMembership.title ||
    "Membership";

  const duration =
    selectedMembership.duration ||
    selectedMembership.period ||
    1;

  const durationUnit =
    selectedMembership.durationUnit ||
    selectedMembership.billingPeriod ||
    "month";

  const features =
    selectedMembership.features ||
    selectedMembership.benefits ||
    [];

  /*
   * ------------------------------------------------------------
   * FORM CHANGE
   * ------------------------------------------------------------
   */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  /*
   * ------------------------------------------------------------
   * PROMO CODE
   * ------------------------------------------------------------
   */

  const handleApplyPromo = () => {
    setPromoError("");

    const code = form.promoCode
      .trim()
      .toUpperCase();

    if (!code) {
      setPromoError(
        "Please enter a promo code."
      );
      return;
    }

    /*
     * Demo promo code.
     *
     * Replace this later with your backend
     * promo/discount API.
     */

    if (code === "DYNAMICS10") {
      setPromoApplied(true);
      return;
    }

    setPromoApplied(false);

    setPromoError(
      "Invalid promo code."
    );
  };

  /*
   * ------------------------------------------------------------
   * REMOVE PROMO
   * ------------------------------------------------------------
   */

  const removePromo = () => {
    setPromoApplied(false);

    setForm((prev) => ({
      ...prev,
      promoCode: "",
    }));

    setPromoError("");
  };

  /*
   * ------------------------------------------------------------
   * VALIDATION
   * ------------------------------------------------------------
   */

  const validateForm = () => {
    if (!form.firstName.trim()) {
      setError(
        "Please enter your first name."
      );
      return false;
    }

    if (!form.lastName.trim()) {
      setError(
        "Please enter your last name."
      );
      return false;
    }

    if (!form.email.trim()) {
      setError(
        "Please enter your email address."
      );
      return false;
    }

    if (
      !/^\S+@\S+\.\S+$/.test(
        form.email.trim()
      )
    ) {
      setError(
        "Please enter a valid email address."
      );
      return false;
    }

    if (!form.phone.trim()) {
      setError(
        "Please enter your phone number."
      );
      return false;
    }

    return true;
  };

  /*
   * ------------------------------------------------------------
   * CONTINUE TO PAYMENT
   * ------------------------------------------------------------
   */

  const handleContinue = async (e) => {
    e.preventDefault();

    setError("");

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      /*
       * We intentionally do NOT create the subscription here.
       *
       * Checkout only prepares the payment information.
       */

      const checkoutData = {
        membership: selectedMembership,

        customer: {
          firstName:
            form.firstName.trim(),
          lastName:
            form.lastName.trim(),
          email:
            form.email.trim().toLowerCase(),
          phone:
            form.phone.trim(),
        },

        pricing: {
          subtotal,
          discount,
          total,
        },

        promoCode: promoApplied
          ? form.promoCode
              .trim()
              .toUpperCase()
          : null,
      };

      console.log(
        "CHECKOUT DATA:",
        checkoutData
      );

      /*
       * Move to Payment page.
       */

      navigate("/payment", {
        state: checkoutData,
      });
    } catch (err) {
      console.error(
        "Checkout error:",
        err
      );

      setError(
        "Unable to continue to payment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * ------------------------------------------------------------
   * DIRECT ACCESS WITHOUT MEMBERSHIP
   * ------------------------------------------------------------
   */

  const hasMembership =
    Boolean(location.state?.membership);

  /*
   * ------------------------------------------------------------
   * PAGE
   * ------------------------------------------------------------
   */

  return (
    <div className="min-h-screen bg-[#080808] text-[#F5F1E8]">
      <PublicNavbar />

      <main className="relative min-h-screen overflow-hidden pt-24">
        {/* Background */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-[0.08]"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2200&q=85')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#080808]/80 via-[#080808]/95 to-[#080808]" />

        <div className="relative mx-auto max-w-[1250px] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">

          {/* ==================================================
              HEADER
          ================================================== */}

          <div className="mx-auto mb-10 max-w-3xl text-center">
            <div className="mb-4 flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-[#E7AE4F]" />

              <span className="text-[10px] uppercase tracking-[0.4em] text-[#E7AE4F]">
                Checkout
              </span>

              <span className="h-px w-8 bg-[#E7AE4F]" />
            </div>

            <h1 className="font-serif text-4xl leading-tight sm:text-5xl">
              Complete your{" "}
              <span className="italic text-[#E7AE4F]">
                membership.
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/40 sm:text-base">
              Review your membership details,
              confirm your information, and
              continue securely to payment.
            </p>
          </div>

          {/* ==================================================
              NO MEMBERSHIP
          ================================================== */}

          {!hasMembership && (
            <div className="mx-auto max-w-2xl border border-[#E7AE4F]/20 bg-[#101010] p-8 text-center shadow-2xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E7AE4F]/10">
                <Dumbbell
                  size={24}
                  className="text-[#E7AE4F]"
                />
              </div>

              <h2 className="mt-5 font-serif text-2xl">
                Choose a membership first
              </h2>

              <p className="mt-3 text-sm leading-6 text-white/40">
                You need to select a Dynamics Gym
                membership before continuing to
                checkout.
              </p>

              <Link
                to="/membership"
                className="mt-7 inline-flex items-center gap-3 bg-[#E7AE4F] px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-[#F2BD62]"
              >
                Choose Membership
                <ArrowRight size={16} />
              </Link>
            </div>
          )}

          {/* ==================================================
              CHECKOUT
          ================================================== */}

          {hasMembership && (
            <form
              onSubmit={handleContinue}
              className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]"
            >

              {/* ==================================================
                  LEFT
              ================================================== */}

              <div className="border border-white/[0.08] bg-[#101010]/95 shadow-2xl">

                {/* Customer Information */}

                <div className="border-b border-white/[0.07] p-6 sm:p-8 lg:p-10">

                  <div className="mb-7">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#E7AE4F]">
                      Step 01
                    </p>

                    <h2 className="mt-2 font-serif text-3xl">
                      Your information
                    </h2>

                    <p className="mt-2 text-sm text-white/40">
                      Confirm the details associated
                      with your gym account.
                    </p>
                  </div>

                  {error && (
                    <div className="mb-6 border border-red-500/20 bg-red-500/[0.06] px-4 py-3">
                      <p className="text-sm text-red-300">
                        {error}
                      </p>
                    </div>
                  )}

                  <div className="grid gap-5 sm:grid-cols-2">

                    <CheckoutInput
                      label="First Name"
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      placeholder="John"
                      icon={User}
                      required
                    />

                    <CheckoutInput
                      label="Last Name"
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      placeholder="Doe"
                      icon={User}
                      required
                    />

                    <CheckoutInput
                      label="Email Address"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      icon={Mail}
                      required
                    />

                    <CheckoutInput
                      label="Phone Number"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+251 9XX XXX XXX"
                      icon={Phone}
                      required
                    />

                  </div>
                </div>

                {/* Membership Information */}

                <div className="border-b border-white/[0.07] p-6 sm:p-8 lg:p-10">

                  <div className="mb-7">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#E7AE4F]">
                      Step 02
                    </p>

                    <h2 className="mt-2 font-serif text-3xl">
                      Membership
                    </h2>

                    <p className="mt-2 text-sm text-white/40">
                      Your selected Dynamics Gym plan.
                    </p>
                  </div>

                  <div className="border border-[#E7AE4F]/25 bg-[#E7AE4F]/[0.04] p-6">

                    <div className="flex items-start justify-between gap-5">

                      <div>
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center border border-[#E7AE4F]/20 bg-[#E7AE4F]/10">
                            <Dumbbell
                              size={19}
                              className="text-[#E7AE4F]"
                            />
                          </div>

                          <div>
                            <h3 className="font-serif text-xl">
                              {membershipName}
                            </h3>

                            <p className="mt-1 text-xs text-white/35">
                              {duration}{" "}
                              {durationUnit}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xl font-semibold">
                          {formatCurrency(price)}
                        </p>

                        <p className="text-[10px] uppercase tracking-wider text-white/30">
                          Total plan
                        </p>
                      </div>

                    </div>

                    {selectedMembership.description && (
                      <p className="mt-5 border-t border-white/[0.06] pt-5 text-sm leading-6 text-white/40">
                        {
                          selectedMembership.description
                        }
                      </p>
                    )}

                    {features.length > 0 && (
                      <div className="mt-6 grid gap-3 sm:grid-cols-2">
                        {features
                          .slice(0, 6)
                          .map((feature, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-2 text-xs text-white/50"
                            >
                              <Check
                                size={13}
                                className="shrink-0 text-[#E7AE4F]"
                              />
                              {typeof feature ===
                              "string"
                                ? feature
                                : feature?.name ||
                                  feature?.title ||
                                  "Membership benefit"}
                            </div>
                          ))}
                      </div>
                    )}

                  </div>

                </div>

                {/* Promo */}

                <div className="p-6 sm:p-8 lg:p-10">

                  <div className="mb-6">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#E7AE4F]">
                      Optional
                    </p>

                    <h2 className="mt-2 font-serif text-2xl">
                      Promo code
                    </h2>
                  </div>

                  {promoApplied ? (
                    <div className="flex items-center justify-between border border-emerald-500/20 bg-emerald-500/[0.06] p-4">

                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-400/10">
                          <Check
                            size={16}
                            className="text-emerald-400"
                          />
                        </div>

                        <div>
                          <p className="text-sm font-medium text-emerald-300">
                            {form.promoCode.toUpperCase()}
                          </p>

                          <p className="text-xs text-white/30">
                            10% discount applied
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={removePromo}
                        className="text-white/30 transition hover:text-white"
                      >
                        <X size={18} />
                      </button>

                    </div>
                  ) : (
                    <div>
                      <div className="flex gap-3">

                        <div className="relative flex-1">
                          <Tag
                            size={17}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
                          />

                          <input
                            type="text"
                            name="promoCode"
                            value={form.promoCode}
                            onChange={handleChange}
                            placeholder="Enter promo code"
                            className="w-full border border-white/[0.09] bg-white/[0.025] py-3.5 pl-11 pr-4 text-sm uppercase text-white outline-none transition placeholder:text-white/20 focus:border-[#E7AE4F]/50"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          className="border border-[#E7AE4F]/30 px-5 text-sm font-medium text-[#E7AE4F] transition hover:bg-[#E7AE4F]/10"
                        >
                          Apply
                        </button>

                      </div>

                      {promoError && (
                        <p className="mt-3 text-xs text-red-300">
                          {promoError}
                        </p>
                      )}

                      <p className="mt-3 text-xs text-white/20">
                        Try{" "}
                        <span className="text-white/40">
                          DYNAMICS10
                        </span>{" "}
                        for a demo 10% discount.
                      </p>
                    </div>
                  )}

                </div>

              </div>

              {/* ==================================================
                  RIGHT — ORDER SUMMARY
              ================================================== */}

              <div className="h-fit border border-white/[0.08] bg-[#101010]/95 shadow-2xl lg:sticky lg:top-28">

                <div className="border-b border-white/[0.07] p-6 sm:p-8">

                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#E7AE4F]">
                    Order Summary
                  </p>

                  <h2 className="mt-2 font-serif text-2xl">
                    Your membership
                  </h2>

                </div>

                <div className="p-6 sm:p-8">

                  {/* Plan */}

                  <div className="flex items-start justify-between gap-5 border-b border-white/[0.07] pb-6">

                    <div>
                      <p className="text-sm font-medium text-white">
                        {membershipName}
                      </p>

                      <p className="mt-1 text-xs text-white/30">
                        {duration}{" "}
                        {durationUnit}
                      </p>
                    </div>

                    <p className="text-sm font-semibold">
                      {formatCurrency(price)}
                    </p>

                  </div>

                  {/* Pricing */}

                  <div className="space-y-4 py-6">

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/40">
                        Subtotal
                      </span>

                      <span className="text-white/70">
                        {formatCurrency(subtotal)}
                      </span>
                    </div>

                    {promoApplied && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-emerald-400">
                          Discount
                        </span>

                        <span className="text-emerald-400">
                          -{formatCurrency(discount)}
                        </span>
                      </div>
                    )}

                  </div>

                  {/* Total */}

                  <div className="border-t border-white/[0.08] pt-6">

                    <div className="flex items-end justify-between">

                      <div>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-white/30">
                          Total
                        </p>

                        <p className="mt-2 font-serif text-3xl">
                          {formatCurrency(total)}
                        </p>
                      </div>

                      <p className="text-xs text-white/25">
                        USD
                      </p>

                    </div>

                  </div>

                  {/* Security */}

                  <div className="mt-7 border border-white/[0.07] bg-white/[0.02] p-4">

                    <div className="flex gap-3">

                      <ShieldCheck
                        size={19}
                        className="shrink-0 text-[#E7AE4F]"
                      />

                      <div>
                        <p className="text-xs font-medium text-white/70">
                          Secure checkout
                        </p>

                        <p className="mt-1 text-[11px] leading-5 text-white/30">
                          Your information is protected
                          and payment will be processed
                          securely.
                        </p>
                      </div>

                    </div>

                  </div>

                  {/* Continue */}

                  <button
                    type="submit"
                    disabled={loading}
                    className="group mt-6 flex w-full items-center justify-center gap-3 bg-[#E7AE4F] py-4 text-sm font-semibold text-black transition hover:bg-[#F2BD62] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading
                      ? "Preparing checkout..."
                      : "Continue to Payment"}

                    {!loading && (
                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    )}
                  </button>

                  {/* Back */}

                  <Link
                    to="/membership"
                    className="mt-4 flex items-center justify-center gap-2 py-3 text-xs text-white/35 transition hover:text-white"
                  >
                    <ArrowLeft size={14} />
                    Change membership
                  </Link>

                  {/* Secure */}

                  <div className="mt-5 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.15em] text-white/20">
                    <Lock size={12} />
                    Secure & encrypted
                  </div>

                </div>

              </div>

            </form>
          )}

          {/* ==================================================
              FOOTER NOTE
          ================================================== */}

          <div className="mt-10 text-center">
            <p className="text-[10px] uppercase tracking-[0.25em] text-white/20">
              Dynamics Fitness Club · Train. Perform. Evolve.
            </p>
          </div>

        </div>
      </main>
    </div>
  );
};

/*
 * ============================================================
 * INPUT COMPONENT
 * ============================================================
 */

const CheckoutInput = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  icon: Icon,
  required = false,
}) => {
  return (
    <div>
      <label className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-white/45">
        {label}

        {required && (
          <span className="ml-1 text-[#E7AE4F]">
            *
          </span>
        )}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
          />
        )}

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={
            name === "email"
              ? "email"
              : name === "phone"
              ? "tel"
              : name
          }
          className={`w-full border border-white/[0.09] bg-white/[0.025] py-3.5 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#E7AE4F]/50 focus:bg-white/[0.04] ${
            Icon
              ? "pl-11 pr-4"
              : "px-4"
          }`}
        />
      </div>
    </div>
  );
};

/*
 * ============================================================
 * CURRENCY
 * ============================================================
 */

const formatCurrency = (value) => {
  const amount = Number(value || 0);

  return new Intl.NumberFormat(
    "en-US",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(amount);
};

export default Checkout;
