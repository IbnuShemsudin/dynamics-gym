import { useEffect, useState } from "react";
import {
  X,
  UserPlus,
  Save,
  Loader2,
} from "lucide-react";

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  gender: "",
  address: "",
  city: "",
  emergencyName: "",
  emergencyRelationship: "",
  emergencyPhone: "",
  goal: "fitness",
  height: "",
  weight: "",
  notes: "",
};

const MemberModal = ({
  member = null,
  onClose,
  onSubmit,
  loading = false,
}) => {
  const [form, setForm] = useState(emptyForm);

  const isEditing = Boolean(member);

  useEffect(() => {
    if (!member) {
      setForm(emptyForm);
      return;
    }

    const user = member.user || {};

    setForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      phone: user.phone || "",
      dateOfBirth: member.dateOfBirth
        ? member.dateOfBirth.slice(0, 10)
        : "",
      gender: member.gender || "",
      address: member.address || "",
      city: member.city || "",
      emergencyName:
        member.emergencyContact?.name || "",
      emergencyRelationship:
        member.emergencyContact?.relationship || "",
      emergencyPhone:
        member.emergencyContact?.phone || "",
      goal:
        member.fitnessProfile?.goal || "fitness",
      height:
        member.fitnessProfile?.height ?? "",
      weight:
        member.fitnessProfile?.weight ?? "",
      notes: member.notes || "",
    });
  }, [member]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await onSubmit({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      dateOfBirth: form.dateOfBirth || undefined,
      gender: form.gender || undefined,

      address: form.address.trim(),
      city: form.city.trim(),

      emergencyContact: {
        name: form.emergencyName.trim(),
        relationship:
          form.emergencyRelationship.trim(),
        phone: form.emergencyPhone.trim(),
      },

      fitnessProfile: {
        goal: form.goal,
        height:
          form.height === ""
            ? undefined
            : Number(form.height),
        weight:
          form.weight === ""
            ? undefined
            : Number(form.weight),
      },

      notes: form.notes.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">

      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#1d2027] shadow-2xl">

        {/* Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.06] bg-[#1d2027] p-5">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff6500]/10 text-[#ff6500]">
              {isEditing ? (
                <Save size={19} />
              ) : (
                <UserPlus size={19} />
              )}
            </div>

            <div>
              <h2 className="text-base font-bold">
                {isEditing
                  ? "Edit Member"
                  : "Add New Member"}
              </h2>

              <p className="text-[11px] text-zinc-500">
                {isEditing
                  ? "Update member information"
                  : "Create a new gym member"}
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-white/5 hover:text-white"
          >
            <X size={19} />
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5"
        >

          {/* Personal */}

          <Section title="Personal Information">

            <div className="grid gap-4 sm:grid-cols-2">

              <Input
                label="First Name"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                required
              />

              <Input
                label="Last Name"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                required
              />

              <Input
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
              />

              <Input
                label="Phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
              />

              <Input
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={handleChange}
              />

              <Select
                label="Gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                options={[
                  ["", "Select gender"],
                  ["male", "Male"],
                  ["female", "Female"],
                  ["other", "Other"],
                  [
                    "prefer_not_to_say",
                    "Prefer not to say",
                  ],
                ]}
              />

              <Input
                label="City"
                name="city"
                value={form.city}
                onChange={handleChange}
              />

              <Input
                label="Address"
                name="address"
                value={form.address}
                onChange={handleChange}
              />

            </div>

          </Section>

          {/* Emergency */}

          <Section title="Emergency Contact">

            <div className="grid gap-4 sm:grid-cols-3">

              <Input
                label="Name"
                name="emergencyName"
                value={form.emergencyName}
                onChange={handleChange}
              />

              <Input
                label="Relationship"
                name="emergencyRelationship"
                value={form.emergencyRelationship}
                onChange={handleChange}
              />

              <Input
                label="Phone"
                name="emergencyPhone"
                value={form.emergencyPhone}
                onChange={handleChange}
              />

            </div>

          </Section>

          {/* Fitness */}

          <Section title="Fitness Profile">

            <div className="grid gap-4 sm:grid-cols-3">

              <Select
                label="Fitness Goal"
                name="goal"
                value={form.goal}
                onChange={handleChange}
                options={[
                  [
                    "fitness",
                    "General Fitness",
                  ],
                  [
                    "weight_loss",
                    "Weight Loss",
                  ],
                  [
                    "muscle_gain",
                    "Muscle Gain",
                  ],
                  [
                    "strength",
                    "Strength",
                  ],
                  [
                    "bodybuilding",
                    "Bodybuilding",
                  ],
                  [
                    "general_health",
                    "General Health",
                  ],
                  ["other", "Other"],
                ]}
              />

              <Input
                label="Height (cm)"
                name="height"
                type="number"
                min="0"
                value={form.height}
                onChange={handleChange}
              />

              <Input
                label="Weight (kg)"
                name="weight"
                type="number"
                min="0"
                value={form.weight}
                onChange={handleChange}
              />

            </div>

          </Section>

          {/* Notes */}

          <Section title="Notes">

            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={4}
              maxLength={2000}
              placeholder="Internal notes about this member..."
              className="w-full resize-none rounded-xl border border-white/[0.06] bg-[#15171c] px-4 py-3 text-xs text-white outline-none placeholder:text-zinc-600 focus:border-[#ff6500]/50"
            />

          </Section>

          {/* Actions */}

          <div className="flex justify-end gap-3 border-t border-white/[0.06] pt-5">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="h-10 rounded-lg border border-white/[0.06] px-5 text-xs font-semibold text-zinc-400 transition hover:bg-white/5 hover:text-white"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex h-10 items-center gap-2 rounded-lg bg-[#ff6500] px-5 text-xs font-bold text-white shadow-lg shadow-orange-500/10 transition hover:bg-[#ff7419] disabled:cursor-not-allowed disabled:opacity-60"
            >

              {loading ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : isEditing ? (
                <Save size={16} />
              ) : (
                <UserPlus size={16} />
              )}

              {loading
                ? "Saving..."
                : isEditing
                ? "Save Changes"
                : "Create Member"}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
};

const Section = ({
  title,
  children,
}) => (
  <section className="mb-7">

    <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-zinc-500">
      {title}
    </h3>

    {children}

  </section>
);

const Input = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  min,
}) => (
  <label className="block">

    <span className="mb-2 block text-[11px] font-medium text-zinc-500">
      {label}
      {required && (
        <span className="ml-1 text-[#ff6500]">
          *
        </span>
      )}
    </span>

    <input
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      required={required}
      min={min}
      className="h-10 w-full rounded-xl border border-white/[0.06] bg-[#15171c] px-3 text-xs text-white outline-none placeholder:text-zinc-600 focus:border-[#ff6500]/50"
    />

  </label>
);

const Select = ({
  label,
  name,
  value,
  onChange,
  options,
}) => (
  <label className="block">

    <span className="mb-2 block text-[11px] font-medium text-zinc-500">
      {label}
    </span>

    <select
      name={name}
      value={value}
      onChange={onChange}
      className="h-10 w-full rounded-xl border border-white/[0.06] bg-[#15171c] px-3 text-xs text-zinc-300 outline-none focus:border-[#ff6500]/50"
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

  </label>
);

export default MemberModal;