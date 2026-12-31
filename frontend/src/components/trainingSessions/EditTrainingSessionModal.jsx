import { useEffect, useState } from "react";
import {
  X,
  CalendarDays,
  Clock,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";

import {
  updateTrainingSession,
} from "../../api/trainingSessionApi";

const sessionTypes = [
  {
    value: "personal_training",
    label: "Personal Training",
  },
  {
    value: "strength",
    label: "Strength",
  },
  {
    value: "cardio",
    label: "Cardio",
  },
  {
    value: "weight_loss",
    label: "Weight Loss",
  },
  {
    value: "bodybuilding",
    label: "Bodybuilding",
  },
  {
    value: "rehabilitation",
    label: "Rehabilitation",
  },
  {
    value: "fitness_assessment",
    label: "Fitness Assessment",
  },
  {
    value: "other",
    label: "Other",
  },
];

const statuses = [
  {
    value: "scheduled",
    label: "Scheduled",
  },
  {
    value: "confirmed",
    label: "Confirmed",
  },
  {
    value: "cancelled",
    label: "Cancelled",
  },
  {
    value: "no_show",
    label: "No Show",
  },
];

const formatDateForInput = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  const year = parsed.getFullYear();
  const month = String(
    parsed.getMonth() + 1
  ).padStart(2, "0");
  const day = String(
    parsed.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const EditTrainingSessionModal = ({
  isOpen,
  session,
  onClose,
  onSuccess,
}) => {
  const [form, setForm] = useState({
    sessionType: "personal_training",
    title: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    durationMinutes: 60,
    status: "scheduled",
    notes: "",
    trainerFeedback: "",
    cancellationReason: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen || !session) return;

    setForm({
      sessionType:
        session.sessionType ||
        "personal_training",

      title: session.title || "",

      description:
        session.description || "",

      date: formatDateForInput(
        session.date
      ),

      startTime:
        session.startTime || "",

      endTime:
        session.endTime || "",

      durationMinutes:
        session.durationMinutes || 60,

      status:
        session.status || "scheduled",

      notes:
        session.notes || "",

      trainerFeedback:
        session.trainerFeedback || "",

      cancellationReason:
        session.cancellationReason || "",
    });

    setError("");
  }, [isOpen, session]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "durationMinutes"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!session?._id) {
      setError("Session ID is missing.");
      return;
    }

    if (
      form.startTime &&
      form.endTime &&
      form.startTime >= form.endTime
    ) {
      setError(
        "End time must be later than start time."
      );
      return;
    }

    if (
      form.status === "cancelled" &&
      !form.cancellationReason.trim()
    ) {
      setError(
        "Please provide a cancellation reason."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response =
        await updateTrainingSession(
          session._id,
          {
            sessionType:
              form.sessionType,

            title:
              form.title,

            description:
              form.description,

            date:
              form.date,

            startTime:
              form.startTime,

            endTime:
              form.endTime,

            durationMinutes:
              Number(
                form.durationMinutes
              ) || 60,

            status:
              form.status,

            notes:
              form.notes,

            trainerFeedback:
              form.trainerFeedback,

            cancellationReason:
              form.cancellationReason,
          }
        );

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Failed to update session."
        );
      }

      onSuccess?.(
        response?.data?.session
      );

      onClose?.();
    } catch (err) {
      console.error(
        "Update training session error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to update training session."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !session) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) =>
          e.stopPropagation()
        }
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#1d2027] border border-white/[0.06] rounded-3xl shadow-2xl"
      >
        {/* Header */}

        <div className="sticky top-0 z-10 bg-[#1d2027] border-b border-white/[0.06] px-6 py-5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-[#ff6500]">
              <CalendarDays size={18} />

              <span className="text-sm font-medium">
                Training Session
              </span>
            </div>

            <h2 className="text-xl font-bold mt-1">
              Edit Session
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/[0.06] transition"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">

            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <span>{error}</span>
              </div>
            )}

            {/* Read-only people */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="bg-[#15171c] rounded-xl p-4">
                <p className="text-xs text-zinc-500">
                  Member
                </p>

                <p className="font-medium mt-1">
                  {session.member?.user
                    ? `${session.member.user.firstName || ""} ${
                        session.member.user.lastName || ""
                      }`.trim()
                    : "Unknown Member"}
                </p>
              </div>

              <div className="bg-[#15171c] rounded-xl p-4">
                <p className="text-xs text-zinc-500">
                  Trainer
                </p>

                <p className="font-medium mt-1">
                  {session.trainer?.user
                    ? `${session.trainer.user.firstName || ""} ${
                        session.trainer.user.lastName || ""
                      }`.trim()
                    : "Unknown Trainer"}
                </p>
              </div>

            </div>

            {/* Session */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Session Type
                </label>

                <select
                  name="sessionType"
                  value={form.sessionType}
                  onChange={handleChange}
                  className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
                >
                  {sessionTypes.map(
                    (type) => (
                      <option
                        key={type.value}
                        value={type.value}
                      >
                        {type.label}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Status
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
                >
                  {statuses.map(
                    (status) => (
                      <option
                        key={status.value}
                        value={status.value}
                      >
                        {status.label}
                      </option>
                    )
                  )}
                </select>
              </div>

            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-2">
                Title
              </label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                maxLength={200}
                className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-2">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none resize-none focus:border-[#ff6500]/50"
              />
            </div>

            {/* Schedule */}

            <div>
              <div className="flex items-center gap-2 mb-4">
                <Clock
                  size={17}
                  className="text-[#ff6500]"
                />

                <h3 className="font-semibold">
                  Schedule
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    Date
                  </label>

                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    Start
                  </label>

                  <input
                    type="time"
                    name="startTime"
                    value={form.startTime}
                    onChange={handleChange}
                    className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    End
                  </label>

                  <input
                    type="time"
                    name="endTime"
                    value={form.endTime}
                    onChange={handleChange}
                    className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    Minutes
                  </label>

                  <input
                    type="number"
                    name="durationMinutes"
                    value={form.durationMinutes}
                    onChange={handleChange}
                    min="1"
                    className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
                  />
                </div>

              </div>
            </div>

            {/* Notes */}

            <div>
              <div className="flex items-center gap-2 mb-3">
                <FileText
                  size={17}
                  className="text-[#ff6500]"
                />

                <h3 className="font-semibold">
                  Notes
                </h3>
              </div>

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={4}
                className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none resize-none focus:border-[#ff6500]/50"
              />
            </div>

            {/* Cancellation */}

            {form.status ===
              "cancelled" && (
              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Cancellation Reason *
                </label>

                <textarea
                  name="cancellationReason"
                  value={
                    form.cancellationReason
                  }
                  onChange={handleChange}
                  rows={3}
                  placeholder="Why is this session being cancelled?"
                  className="w-full bg-[#15171c] border border-red-500/20 rounded-xl px-4 py-3 text-sm outline-none focus:border-red-400/50 resize-none"
                />
              </div>
            )}

            {/* Feedback */}

            <div>
              <label className="block text-sm text-zinc-400 mb-2">
                Trainer Feedback
              </label>

              <textarea
                name="trainerFeedback"
                value={
                  form.trainerFeedback
                }
                onChange={handleChange}
                rows={3}
                placeholder="Trainer feedback..."
                className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none resize-none focus:border-[#ff6500]/50"
              />
            </div>

          </div>

          {/* Footer */}

          <div className="sticky bottom-0 bg-[#1d2027] border-t border-white/[0.06] px-6 py-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.10] transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff6500] hover:bg-[#ff8133] text-white font-semibold transition disabled:opacity-50"
            >
              {saving && (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              )}

              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTrainingSessionModal;