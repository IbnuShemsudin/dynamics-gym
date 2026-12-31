import { useEffect, useState } from "react";
import {
  X,
  User,
  Briefcase,
  Phone,
  Calendar,
  Clock,
  Save,
  Plus,
  AlertCircle,
  Loader2,
} from "lucide-react";

import {
  updateTrainer,
  updateTrainerSchedule,
} from "../../api/trainerApi";

const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const DEFAULT_SCHEDULE = [
  {
    day: "monday",
    enabled: true,
    startTime: "08:00",
    endTime: "17:00",
  },
  {
    day: "tuesday",
    enabled: true,
    startTime: "08:00",
    endTime: "17:00",
  },
  {
    day: "wednesday",
    enabled: true,
    startTime: "08:00",
    endTime: "17:00",
  },
  {
    day: "thursday",
    enabled: true,
    startTime: "08:00",
    endTime: "17:00",
  },
  {
    day: "friday",
    enabled: true,
    startTime: "08:00",
    endTime: "17:00",
  },
  {
    day: "saturday",
    enabled: true,
    startTime: "09:00",
    endTime: "13:00",
  },
  {
    day: "sunday",
    enabled: false,
    startTime: "00:00",
    endTime: "00:00",
  },
];

const EditTrainerModal = ({
  trainer,
  isOpen,
  onClose,
  onUpdated,
}) => {
  const [form, setForm] = useState({
    trainerNumber: "",
    specialization: "",
    certifications: [],
    experienceYears: 0,
    bio: "",
    phone: "",
    email: "",
    availability: "available",
    employmentType: "full_time",
    hireDate: "",
    compensationType: "salary",
    profileImage: "",
    status: "active",
    notes: "",
  });

  const [certificationInput, setCertificationInput] =
    useState("");

  const [schedule, setSchedule] =
    useState(DEFAULT_SCHEDULE);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  /*
  |--------------------------------------------------------------------------
  | Load Trainer
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!trainer || !isOpen) return;

    setForm({
      trainerNumber:
        trainer.trainerNumber || "",

      specialization:
        trainer.specialization || "",

      certifications:
        Array.isArray(trainer.certifications)
          ? trainer.certifications
          : [],

      experienceYears:
        trainer.experienceYears ?? 0,

      bio:
        trainer.bio || "",

      phone:
        trainer.phone ||
        trainer.user?.phone ||
        "",

      email:
        trainer.email ||
        trainer.user?.email ||
        "",

      availability:
        trainer.availability || "available",

      employmentType:
        trainer.employmentType ||
        "full_time",

      hireDate: trainer.hireDate
        ? new Date(trainer.hireDate)
            .toISOString()
            .split("T")[0]
        : "",

      compensationType:
        trainer.compensationType ||
        "salary",

      profileImage:
        trainer.profileImage || "",

      status:
        trainer.status || "active",

      notes:
        trainer.notes || "",
    });

    if (
      Array.isArray(trainer.schedule) &&
      trainer.schedule.length > 0
    ) {
      const normalizedSchedule =
        DAYS.map((day) => {
          const existing =
            trainer.schedule.find(
              (item) => item.day === day
            );

          return (
            existing || {
              day,
              enabled: false,
              startTime: "08:00",
              endTime: "17:00",
            }
          );
        });

      setSchedule(normalizedSchedule);
    } else {
      setSchedule(DEFAULT_SCHEDULE);
    }

    setError("");
    setSuccess("");
    setCertificationInput("");
  }, [trainer, isOpen]);

  /*
  |--------------------------------------------------------------------------
  | Input Handler
  |--------------------------------------------------------------------------
  */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /*
  |--------------------------------------------------------------------------
  | Certification
  |--------------------------------------------------------------------------
  */

  const addCertification = () => {
    const value =
      certificationInput.trim();

    if (!value) return;

    if (
      form.certifications.includes(value)
    ) {
      setCertificationInput("");
      return;
    }

    setForm((prev) => ({
      ...prev,
      certifications: [
        ...prev.certifications,
        value,
      ],
    }));

    setCertificationInput("");
  };

  const removeCertification = (index) => {
    setForm((prev) => ({
      ...prev,
      certifications:
        prev.certifications.filter(
          (_, i) => i !== index
        ),
    }));
  };

  const handleCertificationKeyDown = (
    e
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addCertification();
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Schedule
  |--------------------------------------------------------------------------
  */

  const updateScheduleDay = (
    index,
    field,
    value
  ) => {
    setSchedule((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  /*
  |--------------------------------------------------------------------------
  | Submit
  |--------------------------------------------------------------------------
  */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!trainer?._id) {
      setError("Trainer ID is missing.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      /*
       * Update trainer information
       */

      const payload = {
        trainerNumber:
          form.trainerNumber.trim(),

        specialization:
          form.specialization.trim(),

        certifications:
          form.certifications,

        experienceYears:
          Number(form.experienceYears) || 0,

        bio:
          form.bio.trim(),

        phone:
          form.phone.trim(),

        email:
          form.email.trim(),

        availability:
          form.availability,

        employmentType:
          form.employmentType,

        hireDate:
          form.hireDate || null,

        compensationType:
          form.compensationType,

        profileImage:
          form.profileImage.trim(),

        status:
          form.status,

        notes:
          form.notes.trim(),
      };

      await updateTrainer(
        trainer._id,
        payload
      );

      /*
       * Update schedule separately
       */

      await updateTrainerSchedule(
        trainer._id,
        schedule
      );

      setSuccess(
        "Trainer updated successfully."
      );

      if (onUpdated) {
        await onUpdated();
      }

      /*
       * Give the success message a moment
       * before closing the modal.
       */

      setTimeout(() => {
        onClose();
      }, 700);
    } catch (err) {
      console.error(
        "Update trainer error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to update trainer."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !trainer) {
    return null;
  }

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">

      <div className="w-full max-w-5xl max-h-[95vh] overflow-y-auto bg-[#15171c] border border-white/[0.06] rounded-2xl shadow-2xl">

        {/* ========================================================= */}
        {/* HEADER */}
        {/* ========================================================= */}

        <div className="sticky top-0 z-10 bg-[#15171c] border-b border-white/[0.06] px-6 py-5 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-[#ff6500]/10 border border-[#ff6500]/20 flex items-center justify-center">
              <User
                size={21}
                className="text-[#ff6500]"
              />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                Edit Trainer
              </h2>

              <p className="text-sm text-zinc-500">
                Update trainer information and
                schedule
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.06] transition"
          >
            <X size={20} />
          </button>

        </div>

        {/* ========================================================= */}
        {/* FORM */}
        {/* ========================================================= */}

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-8"
        >

          {/* ===================================================== */}
          {/* ERROR / SUCCESS */}
          {/* ===================================================== */}

          {error && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0"
              />

              <p className="text-sm">
                {error}
              </p>
            </div>
          )}

          {success && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
              {success}
            </div>
          )}

          {/* ===================================================== */}
          {/* BASIC INFORMATION */}
          {/* ===================================================== */}

          <section>

            <SectionTitle
              icon={User}
              title="Basic Information"
              description="Trainer identification and professional details"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <Input
                label="Trainer Number"
                name="trainerNumber"
                value={form.trainerNumber}
                onChange={handleChange}
                required
                placeholder="TR-001"
              />

              <Input
                label="Specialization"
                name="specialization"
                value={form.specialization}
                onChange={handleChange}
                placeholder="Strength & Conditioning"
              />

              <Input
                label="Experience (Years)"
                name="experienceYears"
                type="number"
                min="0"
                value={form.experienceYears}
                onChange={handleChange}
              />

              <Input
                label="Profile Image URL"
                name="profileImage"
                value={form.profileImage}
                onChange={handleChange}
                placeholder="https://..."
              />

            </div>

          </section>

          {/* ===================================================== */}
          {/* CERTIFICATIONS */}
          {/* ===================================================== */}

          <section>

            <SectionTitle
              icon={Briefcase}
              title="Certifications"
              description="Professional certifications and qualifications"
            />

            <div className="flex gap-2">

              <input
                type="text"
                value={certificationInput}
                onChange={(e) =>
                  setCertificationInput(
                    e.target.value
                  )
                }
                onKeyDown={
                  handleCertificationKeyDown
                }
                placeholder="e.g. NASM Certified"
                className="flex-1 input"
              />

              <button
                type="button"
                onClick={addCertification}
                className="px-4 rounded-xl bg-[#ff6500] text-white hover:bg-[#ff8133] transition"
              >
                <Plus size={18} />
              </button>

            </div>

            {form.certifications.length >
              0 && (
              <div className="flex flex-wrap gap-2 mt-3">

                {form.certifications.map(
                  (certification, index) => (
                    <div
                      key={`${certification}-${index}`}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.06] border border-white/[0.10] text-sm text-zinc-200"
                    >

                      <span>
                        {certification}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          removeCertification(
                            index
                          )
                        }
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <X size={14} />
                      </button>

                    </div>
                  )
                )}

              </div>
            )}

          </section>

          {/* ===================================================== */}
          {/* CONTACT */}
          {/* ===================================================== */}

          <section>

            <SectionTitle
              icon={Phone}
              title="Contact Information"
              description="Trainer contact details"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <Input
                label="Phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+251..."
              />

              <Input
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="trainer@example.com"
              />

            </div>

          </section>

          {/* ===================================================== */}
          {/* EMPLOYMENT */}
          {/* ===================================================== */}

          <section>

            <SectionTitle
              icon={Briefcase}
              title="Employment"
              description="Employment and compensation information"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

              <Select
                label="Employment Type"
                name="employmentType"
                value={form.employmentType}
                onChange={handleChange}
                options={[
                  [
                    "full_time",
                    "Full Time",
                  ],
                  [
                    "part_time",
                    "Part Time",
                  ],
                  [
                    "contract",
                    "Contract",
                  ],
                ]}
              />

              <Select
                label="Compensation"
                name="compensationType"
                value={
                  form.compensationType
                }
                onChange={handleChange}
                options={[
                  [
                    "salary",
                    "Salary",
                  ],
                  [
                    "commission",
                    "Commission",
                  ],
                  [
                    "hybrid",
                    "Hybrid",
                  ],
                ]}
              />

              <Input
                label="Hire Date"
                name="hireDate"
                type="date"
                value={form.hireDate}
                onChange={handleChange}
              />

            </div>

          </section>

          {/* ===================================================== */}
          {/* STATUS */}
          {/* ===================================================== */}

          <section>

            <SectionTitle
              icon={Clock}
              title="Status & Availability"
              description="Current trainer availability"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <Select
                label="Availability"
                name="availability"
                value={
                  form.availability
                }
                onChange={handleChange}
                options={[
                  [
                    "available",
                    "Available",
                  ],
                  [
                    "busy",
                    "Busy",
                  ],
                  [
                    "off",
                    "Off",
                  ],
                  [
                    "on_leave",
                    "On Leave",
                  ],
                ]}
              />

              <Select
                label="Status"
                name="status"
                value={form.status}
                onChange={handleChange}
                options={[
                  [
                    "active",
                    "Active",
                  ],
                  [
                    "inactive",
                    "Inactive",
                  ],
                  [
                    "suspended",
                    "Suspended",
                  ],
                ]}
              />

            </div>

          </section>

          {/* ===================================================== */}
          {/* BIO */}
          {/* ===================================================== */}

          <section>

            <SectionTitle
              icon={User}
              title="Bio & Notes"
              description="Additional trainer information"
            />

            <div className="space-y-5">

              <Textarea
                label="Biography"
                name="bio"
                value={form.bio}
                onChange={handleChange}
                rows={4}
                placeholder="Tell us about this trainer..."
              />

              <Textarea
                label="Internal Notes"
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={4}
                placeholder="Internal notes..."
              />

            </div>

          </section>

          {/* ===================================================== */}
          {/* SCHEDULE */}
          {/* ===================================================== */}

          <section>

            <SectionTitle
              icon={Calendar}
              title="Weekly Schedule"
              description="Set the trainer's regular working hours"
            />

            <div className="space-y-3">

              {schedule.map(
                (item, index) => (
                  <div
                    key={item.day}
                    className="grid grid-cols-1 md:grid-cols-[160px_1fr_1fr] gap-4 items-center p-4 rounded-xl bg-[#1d2027] border border-white/[0.06]"
                  >

                    <label className="flex items-center gap-3 cursor-pointer">

                      <input
                        type="checkbox"
                        checked={
                          item.enabled
                        }
                        onChange={(e) =>
                          updateScheduleDay(
                            index,
                            "enabled",
                            e.target.checked
                          )
                        }
                        className="w-4 h-4 accent-[#ff6500]"
                      />

                      <span className="capitalize font-medium">
                        {item.day}
                      </span>

                    </label>

                    <div>
                      <label className="block text-xs text-zinc-500 mb-1">
                        Start Time
                      </label>

                      <input
                        type="time"
                        value={
                          item.startTime
                        }
                        disabled={
                          !item.enabled
                        }
                        onChange={(e) =>
                          updateScheduleDay(
                            index,
                            "startTime",
                            e.target.value
                          )
                        }
                        className="input disabled:opacity-40"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-500 mb-1">
                        End Time
                      </label>

                      <input
                        type="time"
                        value={
                          item.endTime
                        }
                        disabled={
                          !item.enabled
                        }
                        onChange={(e) =>
                          updateScheduleDay(
                            index,
                            "endTime",
                            e.target.value
                          )
                        }
                        className="input disabled:opacity-40"
                      />
                    </div>

                  </div>
                )
              )}

            </div>

          </section>

          {/* ===================================================== */}
          {/* ACTIONS */}
          {/* ===================================================== */}

          <div className="sticky bottom-0 -mx-6 -mb-6 px-6 py-5 bg-[#15171c] border-t border-white/[0.06] flex flex-col sm:flex-row sm:justify-end gap-3">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-3 rounded-xl bg-white/[0.06] text-zinc-300 hover:bg-white/[0.10] hover:text-white transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#ff6500] hover:bg-[#ff8133] text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >

              {loading ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />

                  Updating...
                </>
              ) : (
                <>
                  <Save size={18} />

                  Update Trainer
                </>
              )}

            </button>

          </div>

        </form>

      </div>

      {/* ========================================================= */}
      {/* STYLES */}
      {/* ========================================================= */}

      <style>{`
        .input {
          width: 100%;
          padding: 0.7rem 0.85rem;
          border-radius: 0.75rem;
          background: rgb(15 23 42);
          border: 1px solid rgb(51 65 85);
          color: white;
          outline: none;
          transition: 0.2s;
        }

        .input:focus {
          border-color: rgb(34 211 238);
          box-shadow: 0 0 0 2px rgb(34 211 238 / 0.1);
        }

        .input::placeholder {
          color: rgb(100 116 139);
        }

        input[type="date"]::-webkit-calendar-picker-indicator,
        input[type="time"]::-webkit-calendar-picker-indicator {
          filter: invert(1);
          opacity: 0.6;
        }
      `}</style>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| Section Title
|--------------------------------------------------------------------------
*/

const SectionTitle = ({
  icon: Icon,
  title,
  description,
}) => {
  return (
    <div className="flex items-start gap-3 mb-5">

      <div className="w-9 h-9 rounded-lg bg-[#ff6500]/10 flex items-center justify-center shrink-0">
        <Icon
          size={18}
          className="text-[#ff6500]"
        />
      </div>

      <div>
        <h3 className="font-semibold text-white">
          {title}
        </h3>

        <p className="text-xs text-zinc-500 mt-0.5">
          {description}
        </p>
      </div>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| Input
|--------------------------------------------------------------------------
*/

const Input = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  min,
  placeholder,
}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-300 mb-2">
        {label}

        {required && (
          <span className="text-red-400 ml-1">
            *
          </span>
        )}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        min={min}
        placeholder={placeholder}
        className="input"
      />
    </div>
  );
};

/*
|--------------------------------------------------------------------------
| Select
|--------------------------------------------------------------------------
*/

const Select = ({
  label,
  name,
  value,
  onChange,
  options,
}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-300 mb-2">
        {label}
      </label>

      <select
        name={name}
        value={value}
        onChange={onChange}
        className="input"
      >
        {options.map(
          ([optionValue, optionLabel]) => (
            <option
              key={optionValue}
              value={optionValue}
            >
              {optionLabel}
            </option>
          )
        )}
      </select>
    </div>
  );
};

/*
|--------------------------------------------------------------------------
| Textarea
|--------------------------------------------------------------------------
*/

const Textarea = ({
  label,
  name,
  value,
  onChange,
  rows = 4,
  placeholder,
}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-300 mb-2">
        {label}
      </label>

      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        className="input resize-none"
      />
    </div>
  );
};

export default EditTrainerModal;