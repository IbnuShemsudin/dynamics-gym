import { useEffect, useMemo, useState } from "react";
import {
  X,
  CalendarDays,
  Clock,
  User,
  Dumbbell,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { createTrainingSession } from "../../api/trainingSessionApi";
import { getMembers } from "../../api/memberApi";
import { getTrainers } from "../../api/trainerApi";
import { getAssignments } from "../../api/trainerAssignmentApi";

const INITIAL_FORM = {
  member: "",
  trainer: "",
  assignment: "",
  sessionType: "personal_training",
  title: "",
  description: "",
  date: "",
  startTime: "",
  endTime: "",
  durationMinutes: 60,
  notes: "",
};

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

const CreateTrainingSessionModal = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [form, setForm] = useState(INITIAL_FORM);

  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // -----------------------------------------
  // Load form data
  // -----------------------------------------

  useEffect(() => {
    if (!isOpen) return;

    const loadData = async () => {
      try {
        setLoadingData(true);
        setError("");

        const [
          membersResponse,
          trainersResponse,
          assignmentsResponse,
        ] = await Promise.all([
          getMembers({
            status: "active",
          }),
          getTrainers({
            status: "active",
          }),
          getAssignments({
            status: "active",
          }),
        ]);

        setMembers(
          membersResponse?.data?.members ||
            []
        );

        setTrainers(
          trainersResponse?.data?.trainers ||
            []
        );

        setAssignments(
          assignmentsResponse?.data?.assignments ||
            []
        );
      } catch (err) {
        console.error(
          "Load training session form data error:",
          err
        );

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load session data."
        );
      } finally {
        setLoadingData(false);
      }
    };

    loadData();
  }, [isOpen]);

  // -----------------------------------------
  // Reset
  // -----------------------------------------

  useEffect(() => {
    if (isOpen) {
      setForm(INITIAL_FORM);
      setError("");
    }
  }, [isOpen]);

  // -----------------------------------------
  // Helpers
  // -----------------------------------------

  const getMemberName = (member) => {
    const user = member?.user || {};

    return (
      `${user.firstName || ""} ${
        user.lastName || ""
      }`.trim() ||
      member?.memberNumber ||
      "Unknown Member"
    );
  };

  const getTrainerName = (trainer) => {
    const user = trainer?.user || {};

    return (
      `${user.firstName || ""} ${
        user.lastName || ""
      }`.trim() ||
      trainer?.trainerNumber ||
      "Unknown Trainer"
    );
  };

  // -----------------------------------------
  // Active assignments
  // -----------------------------------------

  const selectedAssignment = useMemo(() => {
    if (!form.assignment) return null;

    return (
      assignments.find(
        (assignment) =>
          assignment._id === form.assignment
      ) || null
    );
  }, [assignments, form.assignment]);

  // -----------------------------------------
  // Member change
  // -----------------------------------------

  const handleMemberChange = (memberId) => {
    const assignment = assignments.find(
      (item) =>
        item.member?._id === memberId &&
        item.status === "active"
    );

    setForm((prev) => ({
      ...prev,
      member: memberId,
      assignment:
        assignment?._id || "",
      trainer:
        assignment?.trainer?._id || "",
    }));

    setError("");
  };

  // -----------------------------------------
  // Input change
  // -----------------------------------------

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

  // -----------------------------------------
  // Submit
  // -----------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!form.member) {
      setError("Please select a member.");
      return;
    }

    if (!form.assignment) {
      setError(
        "This member does not have an active trainer assignment."
      );
      return;
    }

    if (!form.trainer) {
      setError("Please select a trainer.");
      return;
    }

    if (!form.date) {
      setError("Please select a session date.");
      return;
    }

    if (!form.startTime || !form.endTime) {
      setError(
        "Please select both start and end time."
      );
      return;
    }

    if (form.startTime >= form.endTime) {
      setError(
        "End time must be later than start time."
      );
      return;
    }

    try {
      setSaving(true);

      const response =
        await createTrainingSession({
          ...form,
          durationMinutes:
            Number(form.durationMinutes) || 60,
        });

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Failed to create training session."
        );
      }

      onSuccess?.(response?.data?.session);

      onClose?.();
    } catch (err) {
      console.error(
        "Create training session error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to schedule training session."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#1d2027] border border-white/[0.06] rounded-3xl shadow-2xl"
      >
        {/* Header */}

        <div className="sticky top-0 z-10 bg-[#1d2027] border-b border-white/[0.06] px-6 py-5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-[#ff6500]">
              <CalendarDays size={18} />

              <span className="text-sm font-medium">
                Training
              </span>
            </div>

            <h2 className="text-xl font-bold mt-1">
              Schedule Training Session
            </h2>

            <p className="text-sm text-zinc-500 mt-1">
              Schedule a session for an assigned member.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/[0.06] transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Loading */}

        {loadingData ? (
          <div className="p-12 flex flex-col items-center justify-center">
            <Loader2
              size={30}
              className="animate-spin text-[#ff6500]"
            />

            <p className="text-zinc-400 mt-4">
              Loading members, trainers and assignments...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-6">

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

              {/* People */}

              <section>
                <div className="flex items-center gap-2 mb-4">
                  <User
                    size={17}
                    className="text-[#ff6500]"
                  />

                  <h3 className="font-semibold">
                    Member & Trainer
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {/* Member */}

                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">
                      Member *
                    </label>

                    <select
                      name="member"
                      value={form.member}
                      onChange={(e) =>
                        handleMemberChange(
                          e.target.value
                        )
                      }
                      required
                      className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
                    >
                      <option value="">
                        Select member
                      </option>

                      {members.map((member) => (
                        <option
                          key={member._id}
                          value={member._id}
                        >
                          {getMemberName(member)}
                          {member.memberNumber
                            ? ` — ${member.memberNumber}`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Trainer */}

                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">
                      Assigned Trainer *
                    </label>

                    <select
                      name="trainer"
                      value={form.trainer}
                      onChange={handleChange}
                      required
                      disabled={
                        Boolean(form.assignment)
                      }
                      className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50 disabled:opacity-60"
                    >
                      <option value="">
                        Select trainer
                      </option>

                      {trainers.map((trainer) => (
                        <option
                          key={trainer._id}
                          value={trainer._id}
                        >
                          {getTrainerName(trainer)}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>

                {/* Assignment */}

                {form.member && (
                  <div className="mt-4 rounded-xl bg-[#15171c] border border-white/[0.06] p-4">
                    {selectedAssignment ? (
                      <div>
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-zinc-500">
                            Active Trainer Assignment
                          </p>

                          <span className="px-2 py-1 rounded-lg bg-emerald-400/10 text-emerald-400 text-xs">
                            Active
                          </span>
                        </div>

                        <p className="text-sm font-medium mt-2">
                          Goal:{" "}
                          <span className="text-[#ff6500] capitalize">
                            {selectedAssignment.goal?.replace(
                              "_",
                              " "
                            )}
                          </span>
                        </p>

                        {selectedAssignment.notes && (
                          <p className="text-xs text-zinc-500 mt-2">
                            {selectedAssignment.notes}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-amber-400">
                        This member has no active trainer
                        assignment.
                      </p>
                    )}
                  </div>
                )}
              </section>

              {/* Session Information */}

              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Dumbbell
                    size={17}
                    className="text-[#ff6500]"
                  />

                  <h3 className="font-semibold">
                    Session Information
                  </h3>
                </div>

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
                      {sessionTypes.map((type) => (
                        <option
                          key={type.value}
                          value={type.value}
                        >
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">
                      Title
                    </label>

                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Upper Body Training"
                      maxLength={200}
                      className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
                    />
                  </div>

                </div>

                <div className="mt-4">
                  <label className="block text-sm text-zinc-400 mb-2">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Describe the planned session..."
                    className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none resize-none focus:border-[#ff6500]/50"
                  />
                </div>
              </section>

              {/* Schedule */}

              <section>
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
                      Date *
                    </label>

                    <input
                      type="date"
                      name="date"
                      value={form.date}
                      onChange={handleChange}
                      required
                      className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">
                      Start Time *
                    </label>

                    <input
                      type="time"
                      name="startTime"
                      value={form.startTime}
                      onChange={handleChange}
                      required
                      className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">
                      End Time *
                    </label>

                    <input
                      type="time"
                      name="endTime"
                      value={form.endTime}
                      onChange={handleChange}
                      required
                      className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#ff6500]/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-400 mb-2">
                      Duration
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
              </section>

              {/* Notes */}

              <section>
                <div className="flex items-center gap-2 mb-4">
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
                  maxLength={2000}
                  placeholder="Additional notes..."
                  className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm outline-none resize-none focus:border-[#ff6500]/50"
                />
              </section>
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
                disabled={
                  saving ||
                  loadingData ||
                  !form.assignment
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff6500] hover:bg-[#ff8133] text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving && (
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                )}

                {saving
                  ? "Scheduling..."
                  : "Schedule Session"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CreateTrainingSessionModal;