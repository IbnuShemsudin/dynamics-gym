import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  X,
  AlertCircle,
} from "lucide-react";

import {
  completeTrainingSession,
} from "../../api/trainingSessionApi";

const CompleteSessionModal = ({
  isOpen,
  session,
  onClose,
  onSuccess,
}) => {
  const [feedback, setFeedback] =
    useState("");

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  useEffect(() => {
    if (!isOpen) return;

    setFeedback(
      session?.trainerFeedback || ""
    );

    setError("");
  }, [isOpen, session]);

  if (!isOpen || !session) {
    return null;
  }

  const memberUser =
    session.member?.user || {};

  const trainerUser =
    session.trainer?.user || {};

  const memberName =
    `${memberUser.firstName || ""} ${
      memberUser.lastName || ""
    }`.trim() || "Unknown Member";

  const trainerName =
    `${trainerUser.firstName || ""} ${
      trainerUser.lastName || ""
    }`.trim() || "Unknown Trainer";

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!session?._id) {
      setError("Session ID is missing.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response =
        await completeTrainingSession(
          session._id,
          feedback
        );

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Unable to complete session."
        );
      }

      onSuccess?.(
        response?.data?.session
      );

      onClose?.();
    } catch (err) {
      console.error(
        "Complete training session error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to complete training session."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) =>
          e.stopPropagation()
        }
        className="w-full max-w-lg bg-[#1d2027] border border-white/[0.06] rounded-3xl shadow-2xl"
      >
        {/* Header */}

        <div className="px-6 py-5 border-b border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
              <CheckCircle2
                size={22}
                className="text-emerald-400"
              />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Complete Session
              </h2>

              <p className="text-sm text-zinc-500 mt-1">
                Mark this training session as completed.
              </p>
            </div>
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
          <div className="p-6 space-y-5">

            {/* Error */}

            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <span>{error}</span>
              </div>
            )}

            {/* Session Summary */}

            <div className="bg-[#15171c] rounded-2xl p-5 space-y-4">

              <div>
                <p className="text-xs text-zinc-500">
                  Session
                </p>

                <p className="font-semibold mt-1">
                  {session.title ||
                    "Training Session"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <p className="text-xs text-zinc-500">
                    Member
                  </p>

                  <p className="text-sm mt-1">
                    {memberName}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-zinc-500">
                    Trainer
                  </p>

                  <p className="text-sm mt-1">
                    {trainerName}
                  </p>
                </div>

              </div>

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <p className="text-xs text-zinc-500">
                    Date
                  </p>

                  <p className="text-sm mt-1">
                    {session.date
                      ? new Date(
                          session.date
                        ).toLocaleDateString()
                      : "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-zinc-500">
                    Time
                  </p>

                  <p className="text-sm mt-1">
                    {session.startTime} —{" "}
                    {session.endTime}
                  </p>
                </div>

              </div>
            </div>

            {/* Feedback */}

            <div>
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare
                  size={17}
                  className="text-[#ff6500]"
                />

                <label className="text-sm font-medium">
                  Trainer Feedback
                </label>
              </div>

              <textarea
                value={feedback}
                onChange={(e) =>
                  setFeedback(
                    e.target.value
                  )
                }
                rows={5}
                maxLength={3000}
                placeholder="Describe the member's performance, progress, observations, or recommendations..."
                className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-white outline-none resize-none focus:border-[#ff6500]/50"
              />

              <div className="text-right text-xs text-zinc-600 mt-1">
                {feedback.length}/3000
              </div>
            </div>

            {/* Warning */}

            <div className="rounded-xl bg-emerald-400/5 border border-emerald-400/10 p-4">
              <p className="text-sm text-emerald-300">
                Completing this session will change its
                status to{" "}
                <strong>completed</strong>.
              </p>
            </div>

          </div>

          {/* Footer */}

          <div className="border-t border-white/[0.06] px-6 py-4 flex justify-end gap-3">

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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold transition disabled:opacity-50"
            >
              {saving ? (
                <Loader2
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <CheckCircle2
                  size={17}
                />
              )}

              {saving
                ? "Completing..."
                : "Complete Session"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
};

export default CompleteSessionModal;