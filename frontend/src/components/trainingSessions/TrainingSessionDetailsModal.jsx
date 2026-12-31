import {
  CalendarDays,
  Clock,
  Dumbbell,
  FileText,
  Mail,
  Phone,
  User,
  X,
} from "lucide-react";

const TrainingSessionDetailsModal = ({
  isOpen,
  session,
  onClose,
  onEdit,
  onComplete,
}) => {
  if (!isOpen || !session) {
    return null;
  }

  const member = session.member;
  const trainer = session.trainer;

  const memberUser = member?.user || {};
  const trainerUser = trainer?.user || {};

  const memberName =
    `${memberUser.firstName || ""} ${
      memberUser.lastName || ""
    }`.trim() || "Unknown Member";

  const trainerName =
    `${trainerUser.firstName || ""} ${
      trainerUser.lastName || ""
    }`.trim() || "Unknown Trainer";

  const statusClasses = {
    scheduled:
      "bg-[#ff6500]/10 text-[#ff6500] border-[#ff6500]/20",

    confirmed:
      "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",

    completed:
      "bg-blue-400/10 text-blue-400 border-blue-400/20",

    cancelled:
      "bg-red-400/10 text-red-400 border-red-400/20",

    no_show:
      "bg-amber-400/10 text-amber-400 border-amber-400/20",
  };

  const formatSessionType = (value) => {
    if (!value) return "Personal Training";

    return value
      .split("_")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1)
      )
      .join(" ");
  };

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleDateString(
      undefined,
      {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) =>
          e.stopPropagation()
        }
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#1d2027] border border-white/[0.06] rounded-3xl shadow-2xl"
      >
        {/* Header */}

        <div className="sticky top-0 z-10 bg-[#1d2027] border-b border-white/[0.06] px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#ff6500] uppercase tracking-wider">
              Training Session
            </p>

            <h2 className="text-xl font-bold mt-1">
              {session.title ||
                formatSessionType(
                  session.sessionType
                )}
            </h2>

            <p className="text-sm text-zinc-500 mt-1">
              {formatSessionType(
                session.sessionType
              )}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/[0.06] transition"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">

          {/* Status */}

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`px-3 py-1.5 rounded-lg border text-xs capitalize ${
                statusClasses[
                  session.status
                ] ||
                "bg-zinc-400/10 text-zinc-400 border-zinc-500/20"
              }`}
            >
              {session.status?.replace(
                "_",
                " "
              )}
            </span>

            {session.assignment?.goal && (
              <span className="px-3 py-1.5 rounded-lg border border-purple-400/20 bg-purple-400/10 text-purple-400 text-xs capitalize">
                Goal:{" "}
                {session.assignment.goal.replace(
                  "_",
                  " "
                )}
              </span>
            )}
          </div>

          {/* Schedule */}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            <div className="bg-[#15171c] rounded-xl p-4">
              <CalendarDays
                size={18}
                className="text-[#ff6500]"
              />

              <p className="text-xs text-zinc-500 mt-3">
                Date
              </p>

              <p className="text-sm font-medium mt-1">
                {formatDate(session.date)}
              </p>
            </div>

            <div className="bg-[#15171c] rounded-xl p-4">
              <Clock
                size={18}
                className="text-[#ff6500]"
              />

              <p className="text-xs text-zinc-500 mt-3">
                Time
              </p>

              <p className="text-sm font-medium mt-1">
                {session.startTime} —{" "}
                {session.endTime}
              </p>
            </div>

            <div className="bg-[#15171c] rounded-xl p-4">
              <Clock
                size={18}
                className="text-[#ff6500]"
              />

              <p className="text-xs text-zinc-500 mt-3">
                Duration
              </p>

              <p className="text-sm font-medium mt-1">
                {session.durationMinutes ||
                  0}{" "}
                minutes
              </p>
            </div>

          </div>

          {/* Member / Trainer */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Member */}

            <div className="bg-[#15171c] rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <User
                  size={17}
                  className="text-[#ff6500]"
                />

                <h3 className="font-semibold">
                  Member
                </h3>
              </div>

              <div className="flex items-center gap-3">
                {memberUser.profileImage ? (
                  <img
                    src={
                      memberUser.profileImage
                    }
                    alt={memberName}
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#ff6500]/10 flex items-center justify-center">
                    <User
                      size={20}
                      className="text-[#ff6500]"
                    />
                  </div>
                )}

                <div>
                  <p className="font-medium">
                    {memberName}
                  </p>

                  {member?.memberNumber && (
                    <p className="text-xs text-zinc-500 mt-1">
                      {member.memberNumber}
                    </p>
                  )}
                </div>
              </div>

              {memberUser.email && (
                <div className="flex items-center gap-2 text-sm text-zinc-400 mt-4">
                  <Mail size={14} />
                  <span className="truncate">
                    {memberUser.email}
                  </span>
                </div>
              )}

              {memberUser.phone && (
                <div className="flex items-center gap-2 text-sm text-zinc-400 mt-2">
                  <Phone size={14} />
                  <span>
                    {memberUser.phone}
                  </span>
                </div>
              )}
            </div>

            {/* Trainer */}

            <div className="bg-[#15171c] rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Dumbbell
                  size={17}
                  className="text-[#ff6500]"
                />

                <h3 className="font-semibold">
                  Trainer
                </h3>
              </div>

              <div className="flex items-center gap-3">
                {trainerUser.profileImage ? (
                  <img
                    src={
                      trainerUser.profileImage
                    }
                    alt={trainerName}
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#ff6500]/10 flex items-center justify-center">
                    <Dumbbell
                      size={20}
                      className="text-[#ff6500]"
                    />
                  </div>
                )}

                <div>
                  <p className="font-medium">
                    {trainerName}
                  </p>

                  {trainer?.trainerNumber && (
                    <p className="text-xs text-zinc-500 mt-1">
                      {trainer.trainerNumber}
                    </p>
                  )}
                </div>
              </div>

              {trainerUser.email && (
                <div className="flex items-center gap-2 text-sm text-zinc-400 mt-4">
                  <Mail size={14} />
                  <span className="truncate">
                    {trainerUser.email}
                  </span>
                </div>
              )}

              {trainerUser.phone && (
                <div className="flex items-center gap-2 text-sm text-zinc-400 mt-2">
                  <Phone size={14} />
                  <span>
                    {trainerUser.phone}
                  </span>
                </div>
              )}
            </div>

          </div>

          {/* Description */}

          {session.description && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FileText
                  size={16}
                  className="text-[#ff6500]"
                />

                <p className="text-sm font-medium">
                  Description
                </p>
              </div>

              <p className="text-sm text-zinc-300 leading-6 bg-[#15171c] rounded-xl p-4">
                {session.description}
              </p>
            </div>
          )}

          {/* Notes */}

          {session.notes && (
            <div>
              <p className="text-sm font-medium mb-2">
                Notes
              </p>

              <p className="text-sm text-zinc-300 leading-6 bg-[#15171c] rounded-xl p-4">
                {session.notes}
              </p>
            </div>
          )}

          {/* Trainer Feedback */}

          {session.trainerFeedback && (
            <div>
              <p className="text-sm font-medium mb-2">
                Trainer Feedback
              </p>

              <p className="text-sm text-zinc-300 leading-6 bg-[#15171c] rounded-xl p-4">
                {session.trainerFeedback}
              </p>
            </div>
          )}

          {/* Cancellation */}

          {session.status ===
            "cancelled" &&
            session.cancellationReason && (
              <div className="border border-red-500/20 bg-red-500/10 rounded-xl p-4">
                <p className="text-sm font-medium text-red-300">
                  Cancellation Reason
                </p>

                <p className="text-sm text-red-200/80 mt-2">
                  {
                    session.cancellationReason
                  }
                </p>
              </div>
            )}

          {/* Assignment */}

          {session.assignment && (
            <div className="bg-[#15171c] rounded-xl p-4">
              <p className="text-xs text-zinc-500">
                Trainer Assignment
              </p>

              <p className="text-sm mt-2">
                Goal:{" "}
                <span className="text-[#ff6500] capitalize">
                  {session.assignment.goal?.replace(
                    "_",
                    " "
                  ) || "Fitness"}
                </span>
              </p>

              {session.assignment.startDate && (
                <p className="text-xs text-zinc-500 mt-2">
                  Assignment started{" "}
                  {formatDate(
                    session.assignment.startDate
                  )}
                </p>
              )}
            </div>
          )}

        </div>

        {/* Footer */}

        <div className="border-t border-white/[0.06] px-6 py-4 flex flex-wrap justify-end gap-3">

          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.10] transition"
          >
            Close
          </button>

          {session.status !==
            "completed" &&
            session.status !==
              "cancelled" && (
              <button
                onClick={() =>
                  onComplete?.(session)
                }
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold transition"
              >
                Complete Session
              </button>
            )}

          {session.status !==
            "completed" &&
            session.status !==
              "cancelled" && (
              <button
                onClick={() =>
                  onEdit?.(session)
                }
                className="px-5 py-2.5 rounded-xl bg-[#ff6500] hover:bg-[#ff8133] text-white font-semibold transition"
              >
                Edit Session
              </button>
            )}

        </div>
      </div>
    </div>
  );
};

export default TrainingSessionDetailsModal;