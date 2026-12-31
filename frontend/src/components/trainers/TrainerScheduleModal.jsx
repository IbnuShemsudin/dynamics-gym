
import { useEffect, useState } from "react";
import {
  X,
  CalendarDays,
  Clock,
  Save,
  Loader2,
  CheckCircle2,
} from "lucide-react";

import { updateTrainerSchedule } from "../../api/trainerApi";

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

const formatDay = (day) =>
  day.charAt(0).toUpperCase() + day.slice(1);

const TrainerScheduleModal = ({
  trainer,
  onClose,
  onSuccess,
}) => {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // -----------------------------------------
  // Initialize schedule
  // -----------------------------------------

  useEffect(() => {
    if (!trainer) return;

    const existingSchedule = Array.isArray(
      trainer.schedule
    )
      ? trainer.schedule
      : [];

    const normalizedSchedule = DAYS.map((day) => {
      const existingDay = existingSchedule.find(
        (item) => item.day === day
      );

      const defaultDay = DEFAULT_SCHEDULE.find(
        (item) => item.day === day
      );

      return {
        day,
        enabled:
          existingDay?.enabled ??
          defaultDay?.enabled ??
          true,
        startTime:
          existingDay?.startTime ??
          defaultDay?.startTime ??
          "08:00",
        endTime:
          existingDay?.endTime ??
          defaultDay?.endTime ??
          "17:00",
      };
    });

    setSchedule(normalizedSchedule);
  }, [trainer]);

  if (!trainer) return null;

  // -----------------------------------------
  // Update day
  // -----------------------------------------

  const updateDay = (index, field, value) => {
    setSchedule((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  // -----------------------------------------
  // Toggle day
  // -----------------------------------------

  const toggleDay = (index) => {
    setSchedule((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              enabled: !item.enabled,
            }
          : item
      )
    );
  };

  // -----------------------------------------
  // Submit
  // -----------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Validate enabled days
    const invalidDay = schedule.find(
      (item) =>
        item.enabled &&
        (!item.startTime || !item.endTime)
    );

    if (invalidDay) {
      setError(
        `${formatDay(
          invalidDay.day
        )} must have a start and end time.`
      );
      return;
    }

    // Validate time order
    const invalidTime = schedule.find((item) => {
      if (!item.enabled) return false;

      return item.startTime >= item.endTime;
    });

    if (invalidTime) {
      setError(
        `${formatDay(
          invalidTime.day
        )}: end time must be later than start time.`
      );
      return;
    }

    try {
      setLoading(true);

      const response =
        await updateTrainerSchedule(
          trainer._id,
          schedule
        );

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Unable to update trainer schedule."
        );
      }

      setSuccess(
        "Trainer schedule updated successfully."
      );

      if (onSuccess) {
        onSuccess(
          response.data?.trainer ||
            response.data
        );
      }

      // Close shortly after showing success
      setTimeout(() => {
        onClose();
      }, 700);
    } catch (err) {
      console.error(
        "Update trainer schedule error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to update trainer schedule."
      );
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------
  // Trainer name
  // -----------------------------------------

  const trainerName = `${ 
    trainer.user?.firstName || ""
  } ${
    trainer.user?.lastName || ""
  }`.trim();

  // -----------------------------------------
  // Classes
  // -----------------------------------------

  const inputClass =
    "w-full rounded-xl bg-[#15171c] border border-white/[0.06] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#ff6500]/50 focus:ring-2 focus:ring-[#ff6500]/10 disabled:opacity-50";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-3xl max-h-[95vh] overflow-hidden rounded-2xl bg-[#1d2027] border border-white/[0.06] shadow-2xl">
        {/* Header */}

        <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#ff6500]/10 border border-[#ff6500]/20 flex items-center justify-center">
              <CalendarDays
                size={21}
                className="text-[#ff6500]"
              />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                Trainer Schedule
              </h2>

              <p className="text-sm text-zinc-500 mt-1">
                {trainerName || "Trainer"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.06] transition disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Messages */}

        {error && (
          <div className="mx-6 mt-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mx-6 mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            <CheckCircle2 size={17} />
            {success}
          </div>
        )}

        {/* Form */}

        <form onSubmit={handleSubmit}>
          <div className="p-6 overflow-y-auto max-h-[calc(95vh-170px)]">
            {/* Schedule heading */}

            <div className="mb-5">
              <h3 className="text-base font-semibold text-white">
                Weekly Schedule
              </h3>

              <p className="text-sm text-zinc-500 mt-1">
                Enable the days this trainer is available
                and configure their working hours.
              </p>
            </div>

            {/* Schedule */}

            <div className="space-y-3">
              {schedule.map((item, index) => (
                <div
                  key={item.day}
                  className={`rounded-2xl border p-4 transition ${
                    item.enabled
                      ? "border-white/[0.06] bg-[#15171c]"
                      : "border-white/[0.06]/60 bg-[#15171c]/50"
                  }`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-[180px_1fr_1fr] gap-4 items-center">
                    {/* Day */}

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          toggleDay(index)
                        }
                        disabled={loading}
                        className={`relative w-11 h-6 rounded-full transition ${
                          item.enabled
                            ? "bg-[#ff6500]"
                            : "bg-white/[0.12]"
                        }`}
                        aria-label={`Toggle ${item.day}`}
                      >
                        <span
                          className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${
                            item.enabled
                              ? "left-6"
                              : "left-1"
                          }`}
                        />
                      </button>

                      <div>
                        <p
                          className={`font-medium ${
                            item.enabled
                              ? "text-white"
                              : "text-zinc-500"
                          }`}
                        >
                          {formatDay(item.day)}
                        </p>

                        <p className="text-xs text-zinc-600">
                          {item.enabled
                            ? "Working day"
                            : "Day off"}
                        </p>
                      </div>
                    </div>

                    {/* Start */}

                    <div>
                      <label className="block text-xs text-zinc-500 mb-2">
                        Start Time
                      </label>

                      <div className="relative">
                        <Clock
                          size={15}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none"
                        />

                        <input
                          type="time"
                          value={item.startTime}
                          onChange={(e) =>
                            updateDay(
                              index,
                              "startTime",
                              e.target.value
                            )
                          }
                          disabled={
                            loading ||
                            !item.enabled
                          }
                          className={`${inputClass} pl-9`}
                        />
                      </div>
                    </div>

                    {/* End */}

                    <div>
                      <label className="block text-xs text-zinc-500 mb-2">
                        End Time
                      </label>

                      <div className="relative">
                        <Clock
                          size={15}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none"
                        />

                        <input
                          type="time"
                          value={item.endTime}
                          onChange={(e) =>
                            updateDay(
                              index,
                              "endTime",
                              e.target.value
                            )
                          }
                          disabled={
                            loading ||
                            !item.enabled
                          }
                          className={`${inputClass} pl-9`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}

            <div className="mt-5 rounded-xl border border-[#ff6500]/10 bg-[#ff6500]/5 p-4">
              <div className="flex items-center gap-2 text-sm text-[#ff6500]">
                <CalendarDays size={16} />

                <span className="font-medium">
                  {
                    schedule.filter(
                      (day) => day.enabled
                    ).length
                  }{" "}
                  working days
                </span>
              </div>

              <p className="text-xs text-zinc-500 mt-1">
                Disabled days will be treated as days off
                for this trainer.
              </p>
            </div>
          </div>

          {/* Footer */}

          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#1d2027] border-t border-white/[0.06]">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl border border-white/[0.10] text-zinc-300 hover:bg-white/[0.06] hover:text-white transition disabled:opacity-50"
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
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Schedule
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TrainerScheduleModal;
