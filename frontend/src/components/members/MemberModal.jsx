import { useEffect, useState } from "react";
import {
  AlertTriangle,
  HeartPulse,
  Loader2,
  Save,
  ShieldAlert,
  StickyNote,
  User,
  UserPlus,
  X,
} from "lucide-react";

const buildInitialForm = (member) => {
  if (!member) {
    return {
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
  }

  const user = member.user || {};

  return {
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    email: user.email || "",
    phone: user.phone || "",
    dateOfBirth: member.dateOfBirth ? member.dateOfBirth.slice(0, 10) : "",
    gender: member.gender || "",
    address: member.address || "",
    city: member.city || "",
    emergencyName: member.emergencyContact?.name || "",
    emergencyRelationship: member.emergencyContact?.relationship || "",
    emergencyPhone: member.emergencyContact?.phone || "",
    goal: member.fitnessProfile?.goal || "fitness",
    height: member.fitnessProfile?.height ?? "",
    weight: member.fitnessProfile?.weight ?? "",
    notes: member.notes || "",
  };
};

const MemberModal = ({
  member = null,
  onClose,
  onSubmit,
  loading = false,
  submitError = "",
}) => {
  const [form, setForm] = useState(() => buildInitialForm(member));
  const isEditing = Boolean(member);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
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
        relationship: form.emergencyRelationship.trim(),
        phone: form.emergencyPhone.trim(),
      },
      fitnessProfile: {
        goal: form.goal,
        height: form.height === "" ? undefined : Number(form.height),
        weight: form.weight === "" ? undefined : Number(form.weight),
      },
      notes: form.notes.trim(),
    });
  };

  const h = Number(form.height);
  const w = Number(form.weight);
  const bmi =
    Number.isFinite(h) && Number.isFinite(w) && h > 0 && w > 0
      ? (w / ((h / 100) * (h / 100))).toFixed(1)
      : null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={() => !loading && onClose()}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-white/[0.08] bg-[#1d2027] shadow-2xl sm:max-h-[92vh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#1d2027]/95 px-4 py-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff6500]/10 text-[#ff6500]">
              {isEditing ? <Save size={18} /> : <UserPlus size={18} />}
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {isEditing ? "Edit Member" : "Add New Member"}
              </h2>
              <p className="text-[11px] text-zinc-500">
                {isEditing
                  ? "Update member profile and fitness details"
                  : "A member ID and temporary password will be generated"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:space-y-6 sm:p-6">
          {submitError && (
            <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
              <AlertTriangle size={15} className="shrink-0" />
              {submitError}
            </div>
          )}

          {/* Personal */}
          <Section icon={User} title="Personal Information">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="First Name"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="e.g. Abebe"
                required
              />
              <Input
                label="Last Name"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="e.g. Kebede"
                required
              />
              <Input
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="member@example.com"
                disabled={isEditing}
                hint={isEditing ? "Email cannot be changed here." : undefined}
                required
              />
              <Input
                label="Phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+251 9XX XXX XXX"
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
                ]}
              />
              <Input
                label="City"
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Addis Ababa"
              />
              <Input
                label="Address"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Neighborhood / street"
              />
            </div>
          </Section>

          {/* Emergency */}
          <Section icon={ShieldAlert} title="Emergency Contact">
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Contact Name"
                name="emergencyName"
                value={form.emergencyName}
                onChange={handleChange}
                placeholder="Full name"
              />
              <Input
                label="Relationship"
                name="emergencyRelationship"
                value={form.emergencyRelationship}
                onChange={handleChange}
                placeholder="e.g. Brother, Spouse"
              />
              <Input
                label="Phone"
                name="emergencyPhone"
                value={form.emergencyPhone}
                onChange={handleChange}
                placeholder="+251 9XX XXX XXX"
              />
            </div>
          </Section>

          {/* Fitness */}
          <Section
            icon={HeartPulse}
            title="Fitness Profile"
            extra={
              bmi && (
                <span className="rounded-full border border-[#ff6500]/25 bg-[#ff6500]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#ff8133]">
                  BMI: {bmi}
                </span>
              )
            }
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <Select
                label="Fitness Goal"
                name="goal"
                value={form.goal}
                onChange={handleChange}
                options={[
                  ["fitness", "General Fitness"],
                  ["weight_loss", "Weight Loss"],
                  ["muscle_gain", "Muscle Gain"],
                  ["strength", "Strength"],
                  ["bodybuilding", "Bodybuilding"],
                  ["general_health", "General Health"],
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
                placeholder="175"
              />
              <Input
                label="Weight (kg)"
                name="weight"
                type="number"
                min="0"
                value={form.weight}
                onChange={handleChange}
                placeholder="72"
              />
            </div>
          </Section>

          {/* Notes */}
          <Section icon={StickyNote} title="Internal Notes">
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              maxLength={2000}
              placeholder="Medical notes, scheduling preferences, or internal remarks..."
              className="w-full resize-none rounded-xl border border-white/[0.07] bg-[#15171c] px-4 py-3 text-xs text-white outline-none transition placeholder:text-zinc-600 focus:border-[#ff6500]/50 focus:ring-2 focus:ring-[#ff6500]/10"
            />
          </Section>
          </div>

          {/* Sticky Footer */}
          <div className="safe-bottom flex shrink-0 items-center justify-end gap-2.5 border-t border-white/[0.06] bg-[#1d2027] px-4 py-3.5 sm:px-6 sm:py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="h-10 rounded-xl border border-white/[0.08] px-5 text-xs font-semibold text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#ff6500] px-5 text-xs font-bold text-white shadow-lg shadow-orange-500/15 transition hover:bg-[#ff8133] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <Loader2 size={15} className="animate-spin" />
              ) : isEditing ? (
                <Save size={15} />
              ) : (
                <UserPlus size={15} />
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

const Section = ({ icon: Icon, title, extra, children }) => (
  <section className="rounded-2xl border border-white/[0.05] bg-white/[0.015] p-4 sm:p-5">
    <div className="mb-4 flex items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
        <Icon size={14} className="text-[#ff6500]" />
        {title}
      </h3>
      {extra}
    </div>
    {children}
  </section>
);

const Input = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  required = false,
  disabled = false,
  hint,
  min,
}) => (
  <label className="block">
    <span className="mb-1.5 block text-[11px] font-medium text-zinc-400">
      {label}
      {required && <span className="ml-1 text-[#ff6500]">*</span>}
    </span>
    <input
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      min={min}
      className="h-10 w-full rounded-xl border border-white/[0.07] bg-[#15171c] px-3.5 text-xs text-white outline-none transition placeholder:text-zinc-600 focus:border-[#ff6500]/50 focus:ring-2 focus:ring-[#ff6500]/10 disabled:cursor-not-allowed disabled:opacity-50"
    />
    {hint && <span className="mt-1 block text-[10px] text-zinc-500">{hint}</span>}
  </label>
);

const Select = ({ label, name, value, onChange, options }) => (
  <label className="block">
    <span className="mb-1.5 block text-[11px] font-medium text-zinc-400">
      {label}
    </span>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="h-10 w-full rounded-xl border border-white/[0.07] bg-[#15171c] px-3 text-xs text-zinc-200 outline-none transition focus:border-[#ff6500]/50 focus:ring-2 focus:ring-[#ff6500]/10"
    >
      {options.map(([optionValue, optionLabel]) => (
        <option key={optionValue} value={optionValue}>
          {optionLabel}
        </option>
      ))}
    </select>
  </label>
);

export default MemberModal;
