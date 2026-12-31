import { useState } from "react";
import {
  X,
  UserPlus,
  User,
  Mail,
  Phone,
  Lock,
  Dumbbell,
  Award,
  Briefcase,
  DollarSign,
  CalendarDays,
  FileText,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";

import { createTrainer } from "../../api/trainerApi"

const AddTrainerModal = ({ isOpen, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    specialization: "",
    certifications: [""],
    experienceYears: 0,
    bio: "",
    employmentType: "full_time",
    compensationType: "salary",
    hireDate: "",
    notes: "",
  });

  if (!isOpen) return null;

  // -----------------------------------------
  // Handle input
  // -----------------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "experienceYears"
          ? Math.max(0, Number(value))
          : value,
    }));
  };

  // -----------------------------------------
  // Certifications
  // -----------------------------------------

  const handleCertificationChange = (index, value) => {
    setFormData((prev) => {
      const certifications = [...prev.certifications];

      certifications[index] = value;

      return {
        ...prev,
        certifications,
      };
    });
  };

  const addCertification = () => {
    setFormData((prev) => ({
      ...prev,
      certifications: [
        ...prev.certifications,
        "",
      ],
    }));
  };

  const removeCertification = (index) => {
    setFormData((prev) => {
      const certifications =
        prev.certifications.filter(
          (_, i) => i !== index
        );

      return {
        ...prev,
        certifications:
          certifications.length > 0
            ? certifications
            : [""],
      };
    });
  };

  // -----------------------------------------
  // Submit
  // -----------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    // Basic validation
    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim()
    ) {
      setError(
        "First name and last name are required."
      );
      return;
    }

    if (!formData.email.trim()) {
      setError("Email address is required.");
      return;
    }

    if (!formData.password) {
      setError("Password is required.");
      return;
    }

    if (formData.password.length < 6) {
      setError(
        "Password must be at least 6 characters."
      );
      return;
    }

    try {
      setLoading(true);

      const payload = {
        firstName:
          formData.firstName.trim(),

        lastName:
          formData.lastName.trim(),

        email:
          formData.email.trim().toLowerCase(),

        password:
          formData.password,

        phone:
          formData.phone.trim(),

        specialization:
          formData.specialization.trim(),

        certifications:
          formData.certifications
            .map((item) => item.trim())
            .filter(Boolean),

        experienceYears:
          Number(formData.experienceYears) || 0,

        bio:
          formData.bio.trim(),

        employmentType:
          formData.employmentType,

        compensationType:
          formData.compensationType,

        hireDate:
          formData.hireDate || undefined,

        notes:
          formData.notes.trim(),
      };

      const response =
        await createTrainer(payload);

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Unable to create trainer."
        );
      }

      // Notify parent
      if (onSuccess) {
        onSuccess(response.data?.trainer);
      }

      // Reset form
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        phone: "",
        specialization: "",
        certifications: [""],
        experienceYears: 0,
        bio: "",
        employmentType: "full_time",
        compensationType: "salary",
        hireDate: "",
        notes: "",
      });

      onClose();
    } catch (err) {
      console.error(
        "Create trainer error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to create trainer."
      );
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------
  // Reusable input classes
  // -----------------------------------------

  const inputClass =
    "w-full rounded-xl bg-[#15171c] border border-white/[0.06] px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-[#ff6500]/50 focus:ring-2 focus:ring-[#ff6500]/10";

  const labelClass =
    "block text-sm font-medium text-zinc-300 mb-2";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-4xl max-h-[95vh] overflow-hidden rounded-2xl bg-[#1d2027] border border-white/[0.06] shadow-2xl">

        {/* ---------------------------------
            Header
        ---------------------------------- */}

        <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-4">

            <div className="w-11 h-11 rounded-xl bg-[#ff6500]/10 border border-[#ff6500]/20 flex items-center justify-center">
              <UserPlus
                size={21}
                className="text-[#ff6500]"
              />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                Add Trainer
              </h2>

              <p className="text-sm text-zinc-500 mt-1">
                Create a new trainer account
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.06] transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* ---------------------------------
            Error
        ---------------------------------- */}

        {error && (
          <div className="mx-6 mt-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* ---------------------------------
            Form
        ---------------------------------- */}

        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto max-h-[calc(95vh-150px)]"
        >
          <div className="p-6 space-y-8">

            {/* ---------------------------------
                Personal Information
            ---------------------------------- */}

            <section>
              <div className="flex items-center gap-2 mb-5">
                <User
                  size={18}
                  className="text-[#ff6500]"
                />

                <h3 className="font-semibold text-white">
                  Personal Information
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* First Name */}

                <div>
                  <label className={labelClass}>
                    First Name
                    <span className="text-red-400 ml-1">
                      *
                    </span>
                  </label>

                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="Enter first name"
                    className={inputClass}
                    disabled={loading}
                  />
                </div>

                {/* Last Name */}

                <div>
                  <label className={labelClass}>
                    Last Name
                    <span className="text-red-400 ml-1">
                      *
                    </span>
                  </label>

                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Enter last name"
                    className={inputClass}
                    disabled={loading}
                  />
                </div>

                {/* Email */}

                <div>
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-2">
                      <Mail size={14} />
                      Email
                    </span>

                    <span className="text-red-400 ml-1">
                      *
                    </span>
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="trainer@example.com"
                    className={inputClass}
                    disabled={loading}
                  />
                </div>

                {/* Phone */}

                <div>
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-2">
                      <Phone size={14} />
                      Phone
                    </span>
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+251 9XX XXX XXX"
                    className={inputClass}
                    disabled={loading}
                  />
                </div>

                {/* Password */}

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-2">
                      <Lock size={14} />
                      Temporary Password
                    </span>

                    <span className="text-red-400 ml-1">
                      *
                    </span>
                  </label>

                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter initial password"
                    className={inputClass}
                    disabled={loading}
                  />

                  <p className="text-xs text-zinc-600 mt-2">
                    The trainer can use this password
                    to sign in to their account.
                  </p>
                </div>

              </div>
            </section>

            {/* ---------------------------------
                Professional Information
            ---------------------------------- */}

            <section>
              <div className="flex items-center gap-2 mb-5">
                <Dumbbell
                  size={18}
                  className="text-[#ff6500]"
                />

                <h3 className="font-semibold text-white">
                  Professional Information
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* Specialization */}

                <div>
                  <label className={labelClass}>
                    Specialization
                  </label>

                  <input
                    type="text"
                    name="specialization"
                    value={
                      formData.specialization
                    }
                    onChange={handleChange}
                    placeholder="e.g. Strength & Conditioning"
                    className={inputClass}
                    disabled={loading}
                  />
                </div>

                {/* Experience */}

                <div>
                  <label className={labelClass}>
                    Experience
                  </label>

                  <div className="relative">
                    <input
                      type="number"
                      name="experienceYears"
                      min="0"
                      value={
                        formData.experienceYears
                      }
                      onChange={handleChange}
                      className={`${inputClass} pr-16`}
                      disabled={loading}
                    />

                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                      years
                    </span>
                  </div>
                </div>

                {/* Bio */}

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Bio
                  </label>

                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows={4}
                    maxLength={2000}
                    placeholder="Tell us about the trainer's professional background..."
                    className={`${inputClass} resize-none`}
                    disabled={loading}
                  />

                  <div className="text-right text-xs text-zinc-600 mt-1">
                    {formData.bio.length}/2000
                  </div>
                </div>

              </div>
            </section>

            {/* ---------------------------------
                Certifications
            ---------------------------------- */}

            <section>
              <div className="flex items-center justify-between mb-5">

                <div className="flex items-center gap-2">
                  <Award
                    size={18}
                    className="text-[#ff6500]"
                  />

                  <h3 className="font-semibold text-white">
                    Certifications
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={addCertification}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#ff6500]/10 border border-[#ff6500]/20 text-[#ff6500] text-sm hover:bg-[#ff8133]/15 transition"
                >
                  <Plus size={15} />
                  Add
                </button>

              </div>

              <div className="space-y-3">

                {formData.certifications.map(
                  (certification, index) => (
                    <div
                      key={index}
                      className="flex gap-3"
                    >
                      <input
                        type="text"
                        value={certification}
                        onChange={(e) =>
                          handleCertificationChange(
                            index,
                            e.target.value
                          )
                        }
                        placeholder={`Certification ${
                          index + 1
                        }`}
                        className={inputClass}
                        disabled={loading}
                      />

                      {formData.certifications
                        .length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            removeCertification(
                              index
                            )
                          }
                          disabled={loading}
                          className="w-11 shrink-0 rounded-xl border border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/10 transition flex items-center justify-center"
                        >
                          <Trash2 size={17} />
                        </button>
                      )}
                    </div>
                  )
                )}

              </div>
            </section>

            {/* ---------------------------------
                Employment
            ---------------------------------- */}

            <section>
              <div className="flex items-center gap-2 mb-5">
                <Briefcase
                  size={18}
                  className="text-[#ff6500]"
                />

                <h3 className="font-semibold text-white">
                  Employment
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                {/* Employment Type */}

                <div>
                  <label className={labelClass}>
                    Employment Type
                  </label>

                  <select
                    name="employmentType"
                    value={
                      formData.employmentType
                    }
                    onChange={handleChange}
                    className={inputClass}
                    disabled={loading}
                  >
                    <option value="full_time">
                      Full Time
                    </option>

                    <option value="part_time">
                      Part Time
                    </option>

                    <option value="contract">
                      Contract
                    </option>
                  </select>
                </div>

                {/* Compensation */}

                <div>
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-2">
                      <DollarSign size={14} />
                      Compensation
                    </span>
                  </label>

                  <select
                    name="compensationType"
                    value={
                      formData.compensationType
                    }
                    onChange={handleChange}
                    className={inputClass}
                    disabled={loading}
                  >
                    <option value="salary">
                      Salary
                    </option>

                    <option value="commission">
                      Commission
                    </option>

                    <option value="hybrid">
                      Hybrid
                    </option>
                  </select>
                </div>

                {/* Hire Date */}

                <div>
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays size={14} />
                      Hire Date
                    </span>
                  </label>

                  <input
                    type="date"
                    name="hireDate"
                    value={formData.hireDate}
                    onChange={handleChange}
                    className={inputClass}
                    disabled={loading}
                  />
                </div>

              </div>
            </section>

            {/* ---------------------------------
                Notes
            ---------------------------------- */}

            <section>
              <div className="flex items-center gap-2 mb-5">
                <FileText
                  size={18}
                  className="text-[#ff6500]"
                />

                <h3 className="font-semibold text-white">
                  Additional Notes
                </h3>
              </div>

              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={4}
                maxLength={2000}
                placeholder="Any additional information about this trainer..."
                className={`${inputClass} resize-none`}
                disabled={loading}
              />

              <div className="text-right text-xs text-zinc-600 mt-1">
                {formData.notes.length}/2000
              </div>
            </section>

          </div>

          {/* ---------------------------------
              Footer
          ---------------------------------- */}

          <div className="sticky bottom-0 flex items-center justify-end gap-3 px-6 py-4 bg-[#1d2027]/95 backdrop-blur border-t border-white/[0.06]">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl border border-white/[0.10] text-zinc-300 hover:bg-white/[0.06] hover:text-white transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#ff6500] text-white font-semibold hover:bg-[#ff8133] transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                  Creating...
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  Create Trainer
                </>
              )}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTrainerModal;