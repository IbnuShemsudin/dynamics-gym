import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  RefreshCw,
  CalendarDays,
  Clock,
  Dumbbell,
  User,
  CheckCircle2,
  XCircle,
  Eye,
  MoreVertical,
} from "lucide-react";

import {
  getTrainingSessions,
  updateTrainingSession,
} from "../api/trainingSessionApi";

import CreateTrainingSessionModal from "../components/trainingSessions/CreateTrainingSessionModal";
import EditTrainingSessionModal from "../components/trainingSessions/EditTrainingSessionModal";
import TrainingSessionDetailsModal from "../components/trainingSessions/TrainingSessionDetailsModal";
import CompleteSessionModal from "../components/trainingSessions/CompleteSessionModal";

const TrainingSessions = () => {
  // -----------------------------------------
  // State
  // -----------------------------------------

  const [sessions, setSessions] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [dateFilter, setDateFilter] =
    useState("");

  const [showMenu, setShowMenu] =
    useState(null);

  // -----------------------------------------
  // Modal state
  // -----------------------------------------

  const [selectedSession, setSelectedSession] =
    useState(null);

  const [showCreateModal, setShowCreateModal] =
    useState(false);

  const [showDetailsModal, setShowDetailsModal] =
    useState(false);

  const [showEditModal, setShowEditModal] =
    useState(false);

  const [showCompleteModal, setShowCompleteModal] =
    useState(false);

  // -----------------------------------------
  // Processing
  // -----------------------------------------

  const [processingId, setProcessingId] =
    useState(null);

  // -----------------------------------------
  // Load sessions
  // -----------------------------------------

  const loadSessions = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await getTrainingSessions();

      console.log(
        "TRAINING SESSIONS RESPONSE:",
        response
      );

      if (response?.success) {
        setSessions(
          response.data?.sessions || []
        );
      } else {
        setError(
          response?.message ||
            "Failed to load training sessions."
        );
      }
    } catch (err) {
      console.error(
        "Load training sessions error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load training sessions."
      );
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------
  // Initial load
  // -----------------------------------------

  useEffect(() => {
    loadSessions();
  }, []);

  // -----------------------------------------
  // Helpers
  // -----------------------------------------

  const getMemberName = (session) => {
    const user =
      session?.member?.user || {};

    return (
      `${user.firstName || ""} ${
        user.lastName || ""
      }`.trim() || "Unknown Member"
    );
  };

  const getTrainerName = (session) => {
    const user =
      session?.trainer?.user || {};

    return (
      `${user.firstName || ""} ${
        user.lastName || ""
      }`.trim() || "Unknown Trainer"
    );
  };

  const getInitials = (name) => {
    if (!name) return "TS";

    return name
      .split(" ")
      .map((part) => part.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      undefined,
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    );
  };

  const formatSessionType = (type) => {
    if (!type) return "Personal Training";

    return type
      .replaceAll("_", " ")
      .replace(/\b\w/g, (char) =>
        char.toUpperCase()
      );
  };

  const getStatusClasses = (status) => {
    switch (status) {
      case "scheduled":
        return "bg-[#ff6500]/10 text-[#ff6500] border-[#ff6500]/20";

      case "confirmed":
        return "bg-blue-400/10 text-blue-400 border-blue-400/20";

      case "completed":
        return "bg-emerald-400/10 text-emerald-400 border-emerald-400/20";

      case "cancelled":
        return "bg-red-400/10 text-red-400 border-red-400/20";

      case "no_show":
        return "bg-amber-400/10 text-amber-400 border-amber-400/20";

      default:
        return "bg-zinc-400/10 text-zinc-400 border-zinc-500/20";
    }
  };

  // -----------------------------------------
  // Filtering
  // -----------------------------------------

  const filteredSessions = useMemo(() => {
    return sessions.filter((session) => {
      const memberName =
        getMemberName(session).toLowerCase();

      const trainerName =
        getTrainerName(session).toLowerCase();

      const title =
        session.title?.toLowerCase() || "";

      const type =
        session.sessionType?.toLowerCase() || "";

      const searchValue =
        search.toLowerCase().trim();

      const matchesSearch =
        !searchValue ||
        memberName.includes(searchValue) ||
        trainerName.includes(searchValue) ||
        title.includes(searchValue) ||
        type.includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        session.status === statusFilter;

      const sessionDate = session.date
        ? new Date(session.date)
            .toISOString()
            .split("T")[0]
        : "";

      const matchesDate =
        !dateFilter ||
        sessionDate === dateFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDate
      );
    });
  }, [
    sessions,
    search,
    statusFilter,
    dateFilter,
  ]);

  // -----------------------------------------
  // Statistics
  // -----------------------------------------

  const statistics = useMemo(() => {
    return {
      total: sessions.length,

      scheduled: sessions.filter(
        (session) =>
          session.status === "scheduled"
      ).length,

      confirmed: sessions.filter(
        (session) =>
          session.status === "confirmed"
      ).length,

      completed: sessions.filter(
        (session) =>
          session.status === "completed"
      ).length,

      cancelled: sessions.filter(
        (session) =>
          session.status === "cancelled"
      ).length,
    };
  }, [sessions]);

  // -----------------------------------------
  // Open details
  // -----------------------------------------

  const handleViewDetails = (session) => {
    setSelectedSession(session);
    setShowMenu(null);
    setShowDetailsModal(true);
  };

  // -----------------------------------------
  // Open edit
  // -----------------------------------------

  const handleEdit = (session) => {
    setSelectedSession(session);
    setShowMenu(null);
    setShowEditModal(true);
  };

  // -----------------------------------------
  // Open complete
  // -----------------------------------------

  const handleOpenComplete = (session) => {
    setSelectedSession(session);
    setShowMenu(null);
    setShowCompleteModal(true);
  };

  // -----------------------------------------
  // Cancel session
  // -----------------------------------------

  const handleCancel = async (session) => {
    const reason =
      window.prompt(
        "Enter cancellation reason:"
      );

    if (reason === null) return;

    try {
      setProcessingId(session._id);
      setShowMenu(null);

      const response =
        await updateTrainingSession(
          session._id,
          {
            status: "cancelled",
            cancellationReason:
              reason,
          }
        );

      if (response?.success) {
        await loadSessions();

        setSelectedSession(null);
        setShowDetailsModal(false);
        setShowEditModal(false);
      } else {
        alert(
          response?.message ||
            "Unable to cancel session."
        );
      }
    } catch (err) {
      console.error(
        "Cancel session error:",
        err
      );

      alert(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to cancel session."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // -----------------------------------------
  // Created
  // -----------------------------------------

  const handleSessionCreated = async () => {
    setShowCreateModal(false);

    await loadSessions();
  };

  // -----------------------------------------
  // Updated
  // -----------------------------------------

  const handleSessionUpdated = async () => {
    setShowEditModal(false);
    setSelectedSession(null);

    await loadSessions();
  };

  // -----------------------------------------
  // Completed
  // -----------------------------------------

  const handleSessionCompleted = async () => {
    setShowCompleteModal(false);
    setShowDetailsModal(false);
    setSelectedSession(null);

    await loadSessions();
  };

  // -----------------------------------------
  // Loading
  // -----------------------------------------

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-76px)] bg-[#111318] text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-white/[0.10] border-t-[#ff6500] rounded-full animate-spin" />

          <p className="text-zinc-400">
            Loading training sessions...
          </p>
        </div>
      </div>
    );
  }

  // -----------------------------------------
  // Error
  // -----------------------------------------

  if (error) {
    return (
      <div className="min-h-[calc(100vh-76px)] bg-[#111318] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#1d2027] border border-red-500/20 rounded-2xl p-8 text-center">

          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
            <Dumbbell className="text-red-400" />
          </div>

          <h2 className="text-xl font-semibold mb-2">
            Training sessions unavailable
          </h2>

          <p className="text-zinc-400 mb-6">
            {error}
          </p>

          <button
            onClick={loadSessions}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#ff6500] hover:bg-[#ff8133] text-white font-semibold transition"
          >
            <RefreshCw size={18} />
            Try Again
          </button>

        </div>
      </div>
    );
  }

  // -----------------------------------------
  // UI
  // -----------------------------------------

  return (
    <div className="min-h-[calc(100vh-76px)] bg-[#111318] text-white p-4 sm:p-6 lg:p-8">

      {/* --------------------------------- */}
      {/* Header */}
      {/* --------------------------------- */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">

        <div>

          <div className="flex items-center gap-3 mb-2">

            <div className="w-10 h-10 rounded-xl bg-[#ff6500]/10 border border-[#ff6500]/20 flex items-center justify-center">
              <CalendarDays
                size={20}
                className="text-[#ff6500]"
              />
            </div>

            <span className="text-sm font-medium text-[#ff6500]">
              DYNAMICS GYM
            </span>

          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Training Sessions
          </h1>

          <p className="text-zinc-400 mt-1">
            Schedule and manage personal training sessions.
          </p>

        </div>

        <div className="flex items-center gap-3">

          <button
            onClick={loadSessions}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1d2027] border border-white/[0.06] hover:border-[#ff6500]/30 hover:bg-white/[0.06] transition text-sm"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() =>
              setShowCreateModal(true)
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff6500] hover:bg-[#ff8133] text-white font-semibold transition"
          >
            <Plus size={18} />
            Schedule Session
          </button>

        </div>

      </div>

      {/* --------------------------------- */}
      {/* Statistics */}
      {/* --------------------------------- */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-6">

        <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-5">
          <p className="text-sm text-zinc-400">
            Total
          </p>

          <p className="text-2xl font-bold mt-2">
            {statistics.total}
          </p>
        </div>

        <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-5">
          <p className="text-sm text-zinc-400">
            Scheduled
          </p>

          <p className="text-2xl font-bold mt-2 text-[#ff6500]">
            {statistics.scheduled}
          </p>
        </div>

        <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-5">
          <p className="text-sm text-zinc-400">
            Confirmed
          </p>

          <p className="text-2xl font-bold mt-2 text-blue-400">
            {statistics.confirmed}
          </p>
        </div>

        <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-5">
          <p className="text-sm text-zinc-400">
            Completed
          </p>

          <p className="text-2xl font-bold mt-2 text-emerald-400">
            {statistics.completed}
          </p>
        </div>

        <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-5">
          <p className="text-sm text-zinc-400">
            Cancelled
          </p>

          <p className="text-2xl font-bold mt-2 text-red-400">
            {statistics.cancelled}
          </p>
        </div>

      </div>

      {/* --------------------------------- */}
      {/* Filters */}
      {/* --------------------------------- */}

      <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-4 mb-6">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />

            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search member, trainer or session..."
              className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-[#ff6500]/50 transition"
            />

          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value
              )
            }
            className="bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#ff6500]/50"
          >
            <option value="all">
              All Status
            </option>

            <option value="scheduled">
              Scheduled
            </option>

            <option value="confirmed">
              Confirmed
            </option>

            <option value="completed">
              Completed
            </option>

            <option value="cancelled">
              Cancelled
            </option>

            <option value="no_show">
              No Show
            </option>
          </select>

          <div className="relative">

            <CalendarDays
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />

            <input
              type="date"
              value={dateFilter}
              onChange={(e) =>
                setDateFilter(
                  e.target.value
                )
              }
              className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-[#ff6500]/50"
            />

          </div>

        </div>

      </div>

      {/* --------------------------------- */}
      {/* Sessions */}
      {/* --------------------------------- */}

      {filteredSessions.length === 0 ? (

        <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-12 text-center">

          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/[0.06] flex items-center justify-center">
            <CalendarDays
              size={28}
              className="text-zinc-500"
            />
          </div>

          <h2 className="text-lg font-semibold">
            No training sessions found
          </h2>

          <p className="text-zinc-500 mt-2">
            Try changing your filters or schedule a new session.
          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

          {filteredSessions.map(
            (session) => {

              const memberName =
                getMemberName(session);

              const trainerName =
                getTrainerName(session);

              const busy =
                processingId ===
                session._id;

              return (
                <div
                  key={session._id}
                  className="bg-[#1d2027] border border-white/[0.06] rounded-2xl overflow-hidden hover:border-[#ff6500]/20 transition"
                >

                  {/* Card */}

                  <div className="p-5">

                    <div className="flex items-start justify-between">

                      <div className="flex items-center gap-3 min-w-0">

                        <div className="w-12 h-12 rounded-xl bg-[#ff6500]/10 border border-[#ff6500]/20 flex items-center justify-center shrink-0">

                          <span className="text-[#ff6500] font-bold">
                            {getInitials(
                              memberName
                            )}
                          </span>

                        </div>

                        <div className="min-w-0">

                          <h3 className="font-semibold truncate">
                            {session.title ||
                              formatSessionType(
                                session.sessionType
                              )}
                          </h3>

                          <p className="text-xs text-zinc-500 mt-1 truncate">
                            {memberName}
                          </p>

                        </div>

                      </div>

                      {/* Menu */}

                      <div className="relative">

                        <button
                          disabled={busy}
                          onClick={() =>
                            setShowMenu(
                              showMenu ===
                                session._id
                                ? null
                                : session._id
                            )
                          }
                          className="p-2 rounded-lg hover:bg-white/[0.06] text-zinc-500 hover:text-white transition disabled:opacity-40"
                        >
                          <MoreVertical
                            size={18}
                          />
                        </button>

                        {showMenu ===
                          session._id && (

                          <div className="absolute right-0 top-10 z-30 w-52 bg-[#15171c] border border-white/[0.06] rounded-xl shadow-xl overflow-hidden">

                            {/* View */}

                            <button
                              onClick={() =>
                                handleViewDetails(
                                  session
                                )
                              }
                              className="w-full px-4 py-3 flex items-center gap-3 text-sm hover:bg-white/[0.06] transition"
                            >
                              <Eye size={16} />
                              View Details
                            </button>

                            {/* Edit */}

                            {(session.status ===
                              "scheduled" ||
                              session.status ===
                                "confirmed") && (

                              <button
                                onClick={() =>
                                  handleEdit(
                                    session
                                  )
                                }
                                className="w-full px-4 py-3 flex items-center gap-3 text-sm hover:bg-white/[0.06] transition"
                              >
                                <CalendarDays
                                  size={16}
                                />
                                Edit Session
                              </button>
                            )}

                            {/* Complete */}

                            {(session.status ===
                              "scheduled" ||
                              session.status ===
                                "confirmed") && (

                              <button
                                onClick={() =>
                                  handleOpenComplete(
                                    session
                                  )
                                }
                                className="w-full px-4 py-3 flex items-center gap-3 text-sm text-emerald-400 hover:bg-emerald-500/10 transition"
                              >
                                <CheckCircle2
                                  size={16}
                                />
                                Complete
                              </button>
                            )}

                            {/* Cancel */}

                            {(session.status ===
                              "scheduled" ||
                              session.status ===
                                "confirmed") && (

                              <button
                                onClick={() =>
                                  handleCancel(
                                    session
                                  )
                                }
                                className="w-full px-4 py-3 flex items-center gap-3 text-sm text-red-400 hover:bg-red-500/10 transition"
                              >
                                <XCircle
                                  size={16}
                                />
                                Cancel Session
                              </button>
                            )}

                          </div>
                        )}

                      </div>

                    </div>

                    {/* Status */}

                    <div className="flex flex-wrap gap-2 mt-4">

                      <span
                        className={`px-2.5 py-1 rounded-lg border text-xs capitalize ${getStatusClasses(
                          session.status
                        )}`}
                      >
                        {session.status?.replace(
                          "_",
                          " "
                        )}
                      </span>

                      <span className="px-2.5 py-1 rounded-lg border border-white/[0.10] bg-white/[0.06] text-zinc-300 text-xs">
                        {formatSessionType(
                          session.sessionType
                        )}
                      </span>

                    </div>

                    {/* Member */}

                    <div className="flex items-center gap-3 mt-5">

                      <div className="shrink-0">

                        <User
                          size={17}
                          className="text-[#ff6500]"
                        />

                      </div>

                      <div>

                        <p className="text-xs text-zinc-500">
                          Member
                        </p>

                        <p className="text-sm mt-0.5">
                          {memberName}
                        </p>

                      </div>

                    </div>

                    {/* Trainer */}

                    <div className="flex items-center gap-3 mt-4">

                      <Dumbbell
                        size={17}
                        className="text-[#ff6500]"
                      />

                      <div>

                        <p className="text-xs text-zinc-500">
                          Trainer
                        </p>

                        <p className="text-sm mt-0.5">
                          {trainerName}
                        </p>

                      </div>

                    </div>

                    {/* Date */}

                    <div className="flex items-center gap-3 mt-4">

                      <CalendarDays
                        size={17}
                        className="text-[#ff6500]"
                      />

                      <div>

                        <p className="text-xs text-zinc-500">
                          Date
                        </p>

                        <p className="text-sm mt-0.5">
                          {formatDate(
                            session.date
                          )}
                        </p>

                      </div>

                    </div>

                    {/* Time */}

                    <div className="flex items-center gap-3 mt-4">

                      <Clock
                        size={17}
                        className="text-[#ff6500]"
                      />

                      <div>

                        <p className="text-xs text-zinc-500">
                          Time
                        </p>

                        <p className="text-sm mt-0.5">
                          {session.startTime} –{" "}
                          {session.endTime}
                        </p>

                      </div>

                    </div>

                  </div>

                  {/* Footer */}

                  <div className="border-t border-white/[0.06] px-5 py-4 flex items-center justify-between">

                    <span className="text-xs text-zinc-500">
                      {session.durationMinutes ||
                        60}{" "}
                      minutes
                    </span>

                    <button
                      onClick={() =>
                        handleViewDetails(
                          session
                        )
                      }
                      className="text-sm text-[#ff6500] hover:text-[#ff8133] font-medium"
                    >
                      View details
                    </button>

                  </div>

                </div>
              );
            }
          )}

        </div>
      )}

      {/* --------------------------------- */}
      {/* Create Session Modal */}
      {/* --------------------------------- */}

      <CreateTrainingSessionModal
        isOpen={showCreateModal}
        onClose={() =>
          setShowCreateModal(false)
        }
        onSuccess={
          handleSessionCreated
        }
      />

      {/* --------------------------------- */}
      {/* Details Modal */}
      {/* --------------------------------- */}

      <TrainingSessionDetailsModal
        isOpen={showDetailsModal}
        session={selectedSession}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedSession(null);
        }}
        onEdit={() => {
          setShowDetailsModal(false);
          setShowEditModal(true);
        }}
        onComplete={() => {
          setShowDetailsModal(false);
          setShowCompleteModal(true);
        }}
        onCancel={() => {
          if (selectedSession) {
            handleCancel(
              selectedSession
            );
          }
        }}
      />

      {/* --------------------------------- */}
      {/* Edit Modal */}
      {/* --------------------------------- */}

      <EditTrainingSessionModal
        isOpen={showEditModal}
        session={selectedSession}
        onClose={() => {
          setShowEditModal(false);
          setSelectedSession(null);
        }}
        onSuccess={
          handleSessionUpdated
        }
      />

      {/* --------------------------------- */}
      {/* Complete Modal */}
      {/* --------------------------------- */}

      <CompleteSessionModal
        isOpen={showCompleteModal}
        session={selectedSession}
        onClose={() => {
          setShowCompleteModal(false);
          setSelectedSession(null);
        }}
        onSuccess={
          handleSessionCompleted
        }
      />

    </div>
  );
};

export default TrainingSessions;