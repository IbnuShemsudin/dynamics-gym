import { useState } from "react";

import {
  ArrowRight,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  ShieldCheck,
  UserPlus,
  Dumbbell,
  Mail,
  Phone,
  Lock,
  User,
  CalendarDays,
  MapPin,
  HeartPulse,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import PublicNavbar from "../../components/public/PublicNavbar";
import api from "../../api/client";
import { useAuth } from "../../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();

  const {
    setAuthSession,
  } = useAuth();

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [step, setStep] =
    useState(1);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",

    password: "",
    confirmPassword: "",

    dateOfBirth: "",
    gender: "",
    address: "",

    emergencyContactName: "",
    emergencyContactPhone: "",

    agreeTerms: false,
  });

  /*
  |--------------------------------------------------------------------------
  | FORM CHANGE
  |--------------------------------------------------------------------------
  */

  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    setError("");
    setSuccess("");
  };

  /*
  |--------------------------------------------------------------------------
  | STEP 1 VALIDATION
  |--------------------------------------------------------------------------
  */

  const validateStepOne = () => {
    const firstName =
      form.firstName.trim();

    const lastName =
      form.lastName.trim();

    const email =
      form.email.trim();

    const phone =
      form.phone.trim();

    if (!firstName) {
      setError(
        "Please enter your first name."
      );
      return false;
    }

    if (!lastName) {
      setError(
        "Please enter your last name."
      );
      return false;
    }

    if (!email) {
      setError(
        "Please enter your email address."
      );
      return false;
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setError(
        "Please enter a valid email address."
      );
      return false;
    }

    if (!phone) {
      setError(
        "Please enter your phone number."
      );
      return false;
    }

    if (phone.length < 7) {
      setError(
        "Please enter a valid phone number."
      );
      return false;
    }

    return true;
  };

  /*
  |--------------------------------------------------------------------------
  | STEP 2 VALIDATION
  |--------------------------------------------------------------------------
  */

  const validateStepTwo = () => {
    if (!form.password) {
      setError(
        "Please create a password."
      );
      return false;
    }

    if (form.password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
      return false;
    }

    if (
      form.password !==
      form.confirmPassword
    ) {
      setError(
        "Passwords do not match."
      );
      return false;
    }

    if (!form.agreeTerms) {
      setError(
        "Please accept the terms and conditions."
      );
      return false;
    }

    return true;
  };

  /*
  |--------------------------------------------------------------------------
  | NEXT
  |--------------------------------------------------------------------------
  */

  const handleNext = () => {
    setError("");
    setSuccess("");

    if (step === 1) {
      if (validateStepOne()) {
        setStep(2);
      }

      return;
    }

    if (step === 2) {
      if (validateStepTwo()) {
        setStep(3);
      }

      return;
    }
  };

  /*
  |--------------------------------------------------------------------------
  | BACK
  |--------------------------------------------------------------------------
  */

  const handleBack = () => {
    if (loading) {
      return;
    }

    setError("");
    setSuccess("");

    setStep((prev) =>
      Math.max(1, prev - 1)
    );
  };

  /*
  |--------------------------------------------------------------------------
  | REGISTER
  |--------------------------------------------------------------------------
  */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) {
      return;
    }

    setError("");
    setSuccess("");

    /*
    |--------------------------------------------------------------------------
    | VALIDATE ALL STEPS
    |--------------------------------------------------------------------------
    */

    if (!validateStepOne()) {
      setStep(1);
      return;
    }

    if (!validateStepTwo()) {
      setStep(2);
      return;
    }

    try {
      setLoading(true);

      /*
      |--------------------------------------------------------------------------
      | CLEAN PAYLOAD
      |--------------------------------------------------------------------------
      */

      const payload = {
        firstName:
          form.firstName.trim(),

        lastName:
          form.lastName.trim(),

        email:
          form.email
            .trim()
            .toLowerCase(),

        phone:
          form.phone.trim(),

        password:
          form.password,

        ...(form.dateOfBirth
          ? {
              dateOfBirth:
                form.dateOfBirth,
            }
          : {}),

        ...(form.gender
          ? {
              gender:
                form.gender,
            }
          : {}),

        ...(form.address.trim()
          ? {
              address:
                form.address.trim(),
            }
          : {}),

        ...(form.emergencyContactName.trim()
          ? {
              emergencyContactName:
                form.emergencyContactName.trim(),
            }
          : {}),

        ...(form.emergencyContactPhone.trim()
          ? {
              emergencyContactPhone:
                form.emergencyContactPhone.trim(),
            }
          : {}),
      };

      console.log(
        "========== REGISTRATION START =========="
      );

      console.log(
        "REGISTER PAYLOAD:",
        {
          ...payload,
          password: "********",
        }
      );

      /*
      |--------------------------------------------------------------------------
      | IMPORTANT
      |--------------------------------------------------------------------------
      |
      | Backend should create:
      |
      | 1. User
      | 2. Member
      | 3. Member.user -> User._id
      | 4. Access token
      | 5. Refresh token
      |
      */

      const response =
        await api.post(
          "/auth/register",
          payload
        );

      console.log(
        "REGISTER RESPONSE:",
        response
      );

      const data =
        response?.data || {};

      /*
      |--------------------------------------------------------------------------
      | BACKEND ERROR
      |--------------------------------------------------------------------------
      */

      if (
        data?.success === false
      ) {
        throw new Error(
          data?.message ||
            "Registration failed. Please try again."
        );
      }

      /*
      |--------------------------------------------------------------------------
      | NORMALIZE RESPONSE
      |--------------------------------------------------------------------------
      |
      | Supports:
      |
      | data.data.accessToken
      | data.accessToken
      |
      | data.data.user
      | data.user
      |
      */

      const authData =
        data?.data || {};

      const accessToken =
        authData?.accessToken ||
        data?.accessToken ||
        null;

      const refreshToken =
        authData?.refreshToken ||
        data?.refreshToken ||
        null;

      const registeredUser =
        authData?.user ||
        data?.user ||
        null;

      const registeredMember =
        authData?.member ||
        data?.member ||
        null;

      /*
      |--------------------------------------------------------------------------
      | MEMBER ID
      |--------------------------------------------------------------------------
      */

      const memberId =
        registeredMember?._id ||
        registeredMember?.id ||
        authData?.memberId ||
        data?.memberId ||
        null;

      console.log(
        "REGISTERED USER:",
        registeredUser
      );

      console.log(
        "REGISTERED MEMBER:",
        registeredMember
      );

      console.log(
        "MEMBER ID:",
        memberId
      );

      /*
      |--------------------------------------------------------------------------
      | AUTHENTICATED REGISTRATION
      |--------------------------------------------------------------------------
      |
      | THIS IS THE IMPORTANT PART.
      |
      | We immediately put the newly registered
      | user into AuthContext.
      |
      | Therefore:
      |
      | Register
      |   ↓
      | Authenticated
      |   ↓
      | Membership
      |
      | NO LOGIN SCREEN.
      |
      */

      if (
        !accessToken ||
        !registeredUser
      ) {
        throw new Error(
          "Registration succeeded, but the authentication session was not returned by the server."
        );
      }

      setAuthSession({
        accessToken,
        refreshToken,
        user: registeredUser,
        member: registeredMember,
        memberId,
      });

      /*
      |--------------------------------------------------------------------------
      | SUCCESS
      |--------------------------------------------------------------------------
      */

      setSuccess(
        "Account created successfully. Taking you to membership selection..."
      );

      console.log(
        "========== REGISTRATION SUCCESS =========="
      );

      /*
      |--------------------------------------------------------------------------
      | GO DIRECTLY TO MEMBERSHIP
      |--------------------------------------------------------------------------
      */

      setTimeout(() => {
        navigate(
          "/membership",
          {
            replace: true,

            state: {
              registrationComplete:
                true,

              email:
                form.email
                  .trim()
                  .toLowerCase(),

              memberId,
            },
          }
        );
      }, 700);
    } catch (err) {
      console.error(
        "========== REGISTRATION ERROR =========="
      );

      console.error(err);

      console.error(
        "SERVER RESPONSE:",
        err?.response?.data
      );

      const backendMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error;

      setError(
        backendMessage ||
          err?.message ||
          "Unable to create your account. Please try again."
      );

      /*
      |--------------------------------------------------------------------------
      | IMPORTANT
      |--------------------------------------------------------------------------
      |
      | If registration fails, keep the
      | user on the current step.
      |
      */

    } finally {
      setLoading(false);

      console.log(
        "========== REGISTRATION END =========="
      );
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#080808] text-[#F5F1E8]">

      <PublicNavbar />

      <main className="relative min-h-screen pt-24">

        {/* Background */}

        <div
          className="absolute inset-0 bg-cover bg-center opacity-[0.13]"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2200&q=85')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#080808]/70 via-[#080808]/90 to-[#080808]" />

        <div className="relative mx-auto max-w-[1250px] px-6 py-12 sm:px-10 lg:px-16 lg:py-20">

          {/* Header */}

          <div className="mx-auto mb-12 max-w-2xl text-center">

            <div className="mb-5 flex items-center justify-center gap-3">

              <span className="h-px w-8 bg-[#E7AE4F]" />

              <span className="text-[10px] uppercase tracking-[0.4em] text-[#E7AE4F]">
                Become a Member
              </span>

              <span className="h-px w-8 bg-[#E7AE4F]" />

            </div>

            <h1 className="font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
              Start your{" "}
              <span className="italic text-[#E7AE4F]">
                journey.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/45 sm:text-base">
              Create your Dynamics Gym account and take the
              first step toward a stronger version of yourself.
            </p>

          </div>

          {/* Content */}

          <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">

            {/* LEFT PANEL */}

            <div className="hidden flex-col justify-between border border-white/[0.08] bg-white/[0.025] p-8 lg:flex xl:p-10">

              <div>

                <div className="mb-10 flex items-center gap-3">

                  <div className="flex h-11 w-11 items-center justify-center border border-[#E7AE4F]/30 bg-[#E7AE4F]/[0.08]">

                    <Dumbbell
                      size={21}
                      className="text-[#E7AE4F]"
                    />

                  </div>

                  <div>

                    <div className="font-serif text-lg">
                      DYNAMICS
                    </div>

                    <div className="text-[8px] tracking-[0.35em] text-[#E7AE4F]">
                      FITNESS CLUB
                    </div>

                  </div>

                </div>

                <h2 className="font-serif text-3xl leading-tight">
                  More than a gym.
                  <br />

                  <span className="italic text-[#E7AE4F]">
                    A standard.
                  </span>
                </h2>

                <p className="mt-6 text-sm leading-7 text-white/40">
                  Your membership gives you access to a premium
                  training environment designed around progress,
                  consistency and performance.
                </p>

                <div className="mt-9 space-y-5">

                  <Benefit
                    icon={Dumbbell}
                    title="Premium Training"
                    text="Modern equipment built for serious training."
                  />

                  <Benefit
                    icon={HeartPulse}
                    title="Performance Focus"
                    text="Train with structure and purpose."
                  />

                  <Benefit
                    icon={ShieldCheck}
                    title="Member First"
                    text="A secure account and personalised experience."
                  />

                </div>

              </div>

              <div className="mt-12 border-t border-white/[0.07] pt-6">

                <p className="text-[11px] uppercase tracking-[0.25em] text-white/25">
                  Train. Perform. Evolve.
                </p>

              </div>

            </div>

            {/* REGISTRATION CARD */}

            <div className="border border-white/[0.08] bg-[#101010]/95 shadow-2xl">

              {/* Progress */}

              <div className="border-b border-white/[0.07] px-6 py-5 sm:px-8">

                <div className="flex items-center justify-between">

                  <StepIndicator
                    number="01"
                    label="Personal"
                    active={step === 1}
                    complete={step > 1}
                  />

                  <div className="mx-3 h-px flex-1 bg-white/[0.08]" />

                  <StepIndicator
                    number="02"
                    label="Security"
                    active={step === 2}
                    complete={step > 2}
                  />

                  <div className="mx-3 h-px flex-1 bg-white/[0.08]" />

                  <StepIndicator
                    number="03"
                    label="Details"
                    active={step === 3}
                    complete={false}
                  />

                </div>

              </div>

              <form onSubmit={handleSubmit}>

                <div className="p-6 sm:p-8 lg:p-10">

                  {/* Error */}

                  {error && (
                    <div className="mb-6 border border-red-500/20 bg-red-500/[0.06] px-4 py-3">

                      <p className="text-sm text-red-300">
                        {error}
                      </p>

                    </div>
                  )}

                  {/* Success */}

                  {success && (
                    <div className="mb-6 flex items-center gap-3 border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3">

                      <Check
                        size={17}
                        className="text-emerald-400"
                      />

                      <p className="text-sm text-emerald-300">
                        {success}
                      </p>

                    </div>
                  )}

                  {/* STEP 1 */}

                  {step === 1 && (
                    <div>

                      <div className="mb-8">

                        <p className="text-[10px] uppercase tracking-[0.3em] text-[#E7AE4F]">
                          Step 01
                        </p>

                        <h2 className="mt-2 font-serif text-3xl">
                          Tell us about you
                        </h2>

                        <p className="mt-2 text-sm text-white/40">
                          Let's start with your basic information.
                        </p>

                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">

                        <InputField
                          label="First Name"
                          name="firstName"
                          value={form.firstName}
                          onChange={handleChange}
                          placeholder="John"
                          icon={User}
                          required
                        />

                        <InputField
                          label="Last Name"
                          name="lastName"
                          value={form.lastName}
                          onChange={handleChange}
                          placeholder="Doe"
                          icon={User}
                          required
                        />

                        <InputField
                          label="Email Address"
                          name="email"
                          type="email"
                          value={form.email}
                          onChange={handleChange}
                          placeholder="john@example.com"
                          icon={Mail}
                          required
                        />

                        <InputField
                          label="Phone Number"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          placeholder="+251 9XX XXX XXX"
                          icon={Phone}
                          required
                        />

                        <InputField
                          label="Date of Birth"
                          name="dateOfBirth"
                          type="date"
                          value={form.dateOfBirth}
                          onChange={handleChange}
                          icon={CalendarDays}
                        />

                        <SelectField
                          label="Gender"
                          name="gender"
                          value={form.gender}
                          onChange={handleChange}
                          options={[
                            {
                              value: "",
                              label: "Select gender",
                            },
                            {
                              value: "male",
                              label: "Male",
                            },
                            {
                              value: "female",
                              label: "Female",
                            },
                            {
                              value: "other",
                              label: "Other",
                            },
                          ]}
                        />

                        <div className="sm:col-span-2">

                          <InputField
                            label="Address"
                            name="address"
                            value={form.address}
                            onChange={handleChange}
                            placeholder="Addis Ababa, Ethiopia"
                            icon={MapPin}
                          />

                        </div>

                      </div>

                    </div>
                  )}

                  {/* STEP 2 */}

                  {step === 2 && (
                    <div>

                      <div className="mb-8">

                        <p className="text-[10px] uppercase tracking-[0.3em] text-[#E7AE4F]">
                          Step 02
                        </p>

                        <h2 className="mt-2 font-serif text-3xl">
                          Secure your account
                        </h2>

                        <p className="mt-2 text-sm text-white/40">
                          Create a secure password for your member
                          account.
                        </p>

                      </div>

                      <div className="space-y-5">

                        <PasswordField
                          label="Password"
                          name="password"
                          value={form.password}
                          onChange={handleChange}
                          placeholder="Minimum 8 characters"
                          show={showPassword}
                          onToggle={() =>
                            setShowPassword(
                              (prev) => !prev
                            )
                          }
                        />

                        <PasswordField
                          label="Confirm Password"
                          name="confirmPassword"
                          value={form.confirmPassword}
                          onChange={handleChange}
                          placeholder="Repeat your password"
                          show={showConfirmPassword}
                          onToggle={() =>
                            setShowConfirmPassword(
                              (prev) => !prev
                            )
                          }
                        />

                        <div className="border border-white/[0.07] bg-white/[0.02] p-5">

                          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/35">
                            Password requirements
                          </p>

                          <div className="space-y-2">

                            <PasswordRequirement
                              text="At least 8 characters"
                              valid={
                                form.password.length >= 8
                              }
                            />

                            <PasswordRequirement
                              text="Passwords match"
                              valid={
                                form.password.length > 0 &&
                                form.password ===
                                  form.confirmPassword
                              }
                            />

                          </div>

                        </div>

                        <label className="flex cursor-pointer items-start gap-3">

                          <input
                            type="checkbox"
                            name="agreeTerms"
                            checked={form.agreeTerms}
                            onChange={handleChange}
                            className="mt-1 h-4 w-4 accent-[#E7AE4F]"
                          />

                          <span className="text-xs leading-6 text-white/45">

                            I agree to the Dynamics Gym{" "}

                            <button
                              type="button"
                              className="text-[#E7AE4F] hover:text-[#F2BD62]"
                            >
                              Terms & Conditions
                            </button>{" "}

                            and{" "}

                            <button
                              type="button"
                              className="text-[#E7AE4F] hover:text-[#F2BD62]"
                            >
                              Privacy Policy
                            </button>
                            .

                          </span>

                        </label>

                      </div>

                    </div>
                  )}

                  {/* STEP 3 */}

                  {step === 3 && (
                    <div>

                      <div className="mb-8">

                        <p className="text-[10px] uppercase tracking-[0.3em] text-[#E7AE4F]">
                          Step 03
                        </p>

                        <h2 className="mt-2 font-serif text-3xl">
                          Almost there
                        </h2>

                        <p className="mt-2 text-sm text-white/40">
                          Add an emergency contact so we can keep
                          you safe while training.
                        </p>

                      </div>

                      <div className="space-y-5">

                        <InputField
                          label="Emergency Contact Name"
                          name="emergencyContactName"
                          value={form.emergencyContactName}
                          onChange={handleChange}
                          placeholder="Full name"
                          icon={User}
                        />

                        <InputField
                          label="Emergency Contact Phone"
                          name="emergencyContactPhone"
                          value={form.emergencyContactPhone}
                          onChange={handleChange}
                          placeholder="+251 9XX XXX XXX"
                          icon={Phone}
                        />

                        {/* Summary */}

                        <div className="mt-8 border border-[#E7AE4F]/20 bg-[#E7AE4F]/[0.04] p-6">

                          <div className="mb-5 flex items-center gap-3">

                            <UserPlus
                              size={19}
                              className="text-[#E7AE4F]"
                            />

                            <h3 className="font-semibold">
                              Registration Summary
                            </h3>

                          </div>

                          <div className="grid gap-4 sm:grid-cols-2">

                            <SummaryItem
                              label="Name"
                              value={`${form.firstName} ${form.lastName}`}
                            />

                            <SummaryItem
                              label="Email"
                              value={form.email}
                            />

                            <SummaryItem
                              label="Phone"
                              value={form.phone}
                            />

                            <SummaryItem
                              label="Gender"
                              value={
                                form.gender ||
                                "Not specified"
                              }
                            />

                          </div>

                        </div>

                      </div>

                    </div>
                  )}

                </div>

                {/* Actions */}

                <div className="flex items-center justify-between border-t border-white/[0.07] px-6 py-5 sm:px-8">

                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={loading}
                      className="inline-flex items-center gap-2 px-4 py-3 text-sm text-white/50 transition hover:text-white disabled:opacity-40"
                    >
                      <ArrowLeft size={16} />
                      Back
                    </button>
                  ) : (
                    <Link
                      to="/"
                      className="inline-flex items-center gap-2 px-4 py-3 text-sm text-white/50 transition hover:text-white"
                    >
                      <ArrowLeft size={16} />
                      Home
                    </Link>
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={loading}
                      className="group inline-flex items-center gap-3 bg-[#E7AE4F] px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-[#F2BD62] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Continue

                      <ArrowRight
                        size={16}
                        className="transition-transform group-hover:translate-x-1"
                      />

                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={loading}
                      className="group inline-flex items-center gap-3 bg-[#E7AE4F] px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-[#F2BD62] disabled:cursor-not-allowed disabled:opacity-50"
                    >

                      {loading
                        ? "Creating Account..."
                        : "Create Account"}

                      {!loading && (
                        <ArrowRight
                          size={16}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      )}

                    </button>
                  )}

                </div>

              </form>

            </div>

          </div>

          {/* Login */}

          <div className="mt-8 text-center">

            <p className="text-sm text-white/35">

              Already have a Dynamics Gym account?

              <Link
                to="/login"
                className="ml-2 text-[#E7AE4F] transition hover:text-[#F2BD62]"
              >
                Sign in
              </Link>

            </p>

          </div>

        </div>

      </main>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| INPUT
|--------------------------------------------------------------------------
*/

const InputField = ({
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
|--------------------------------------------------------------------------
| SELECT
|--------------------------------------------------------------------------
*/

const SelectField = ({
  label,
  name,
  value,
  onChange,
  options,
}) => {
  return (
    <div>

      <label className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-white/45">
        {label}
      </label>

      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full appearance-none border border-white/[0.09] bg-[#111111] px-4 py-3.5 text-sm text-white outline-none transition focus:border-[#E7AE4F]/50"
      >

        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-[#111111]"
          >
            {option.label}
          </option>
        ))}

      </select>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| PASSWORD
|--------------------------------------------------------------------------
*/

const PasswordField = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  show,
  onToggle,
}) => {
  return (
    <div>

      <label className="mb-2 block text-xs font-medium uppercase tracking-[0.15em] text-white/45">

        {label}

        <span className="ml-1 text-[#E7AE4F]">
          *
        </span>

      </label>

      <div className="relative">

        <Lock
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
        />

        <input
          type={
            show
              ? "text"
              : "password"
          }
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full border border-white/[0.09] bg-white/[0.025] py-3.5 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#E7AE4F]/50 focus:bg-white/[0.04]"
        />

        <button
          type="button"
          onClick={onToggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-white/25 transition hover:text-[#E7AE4F]"
        >
          {show ? (
            <EyeOff size={17} />
          ) : (
            <Eye size={17} />
          )}
        </button>

      </div>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| PASSWORD REQUIREMENT
|--------------------------------------------------------------------------
*/

const PasswordRequirement = ({
  text,
  valid,
}) => {
  return (
    <div className="flex items-center gap-2">

      <div
        className={`flex h-4 w-4 items-center justify-center rounded-full ${
          valid
            ? "bg-emerald-400/20 text-emerald-400"
            : "bg-white/[0.06] text-white/20"
        }`}
      >
        <Check size={10} />
      </div>

      <span
        className={`text-xs ${
          valid
            ? "text-emerald-400"
            : "text-white/35"
        }`}
      >
        {text}
      </span>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| STEP INDICATOR
|--------------------------------------------------------------------------
*/

const StepIndicator = ({
  number,
  label,
  active,
  complete,
}) => {
  return (
    <div className="flex shrink-0 items-center gap-2">

      <div
        className={`flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-semibold transition ${
          active
            ? "bg-[#E7AE4F] text-black"
            : complete
            ? "bg-emerald-400 text-black"
            : "bg-white/[0.06] text-white/30"
        }`}
      >
        {complete ? (
          <Check size={14} />
        ) : (
          number
        )}
      </div>

      <span
        className={`hidden text-[10px] uppercase tracking-[0.15em] sm:block ${
          active
            ? "text-white"
            : "text-white/25"
        }`}
      >
        {label}
      </span>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| BENEFIT
|--------------------------------------------------------------------------
*/

const Benefit = ({
  icon: Icon,
  title,
  text,
}) => {
  return (
    <div className="flex gap-4">

      <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/[0.08] bg-white/[0.02]">

        <Icon
          size={17}
          className="text-[#E7AE4F]"
        />

      </div>

      <div>

        <h3 className="text-sm font-medium">
          {title}
        </h3>

        <p className="mt-1 text-xs leading-5 text-white/35">
          {text}
        </p>

      </div>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| SUMMARY
|--------------------------------------------------------------------------
*/

const SummaryItem = ({
  label,
  value,
}) => {
  return (
    <div>

      <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
        {label}
      </p>

      <p className="mt-1 truncate text-sm text-white/65">
        {value || "Not provided"}
      </p>

    </div>
  );
};

export default Register;
