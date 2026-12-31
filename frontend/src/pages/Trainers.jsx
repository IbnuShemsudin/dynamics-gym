
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Dumbbell,
  User,
  Phone,
  Mail,
  Award,
  BriefcaseBusiness,
  CalendarDays,
  MoreVertical,
  Pencil,
  Trash2,
  Eye,
  X,
} from "lucide-react";

import {
  getTrainers,
  deleteTrainer,
} from "../api/trainerApi";

import AddTrainerModal from "../components/trainers/AddTrainerModal";
import EditTrainerModal from "../components/trainers/EditTrainerModal";
import TrainerScheduleModal from "../components/trainers/TrainerScheduleModal";

const Trainers = () => {
  // -----------------------------------------
  // State
  // -----------------------------------------

  const [trainers, setTrainers] = useState([]);
  const [scheduleTrainer, setScheduleTrainer] =
      useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("all");

  const [availabilityFilter, setAvailabilityFilter] =
    useState("all");

  const [showAddModal, setShowAddModal] =
    useState(false);

  const [editingTrainer, setEditingTrainer] =
    useState(null);

  const [selectedTrainer, setSelectedTrainer] =
    useState(null);

  const [showMenu, setShowMenu] = useState(null);

  // -----------------------------------------
  // Load Trainers
  // -----------------------------------------

  const loadTrainers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTrainers();

      console.log(
        "TRAINERS RESPONSE:",
        response
      );

      if (response?.success) {
        setTrainers(
          response.data?.trainers || []
        );
      } else {
        setError(
          response?.message ||
            "Failed to load trainers."
        );
      }
    } catch (err) {
      console.error(
        "Load trainers error:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load trainers."
      );
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------
  // Initial Load
  // -----------------------------------------

  useEffect(() => {
    loadTrainers();
  }, []);

  // -----------------------------------------
  // Filter Trainers
  // -----------------------------------------

  const filteredTrainers = useMemo(() => {
    return trainers.filter((trainer) => {
      const user = trainer.user || {};

      const fullName =
        `${user.firstName || ""} ${
          user.lastName || ""
        }`.toLowerCase();

      const trainerNumber =
        trainer.trainerNumber?.toLowerCase() || "";

      const specialization =
        trainer.specialization?.toLowerCase() || "";

      const searchValue =
        search.toLowerCase().trim();

      const matchesSearch =
        !searchValue ||
        fullName.includes(searchValue) ||
        trainerNumber.includes(searchValue) ||
        specialization.includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        trainer.status === statusFilter;

      const matchesAvailability =
        availabilityFilter === "all" ||
        trainer.availability ===
          availabilityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesAvailability
      );
    });
  }, [
    trainers,
    search,
    statusFilter,
    availabilityFilter,
  ]);

  // -----------------------------------------
  // Delete Trainer
  // -----------------------------------------

  const handleDelete = async (trainer) => {
    const user = trainer.user || {};

    const name =
      `${user.firstName || ""} ${
        user.lastName || ""
      }`.trim();

    const confirmed = window.confirm(
      `Are you sure you want to delete ${
        name || "this trainer"
      }?`
    );

    if (!confirmed) return;

    try {
      setShowMenu(null);

      await deleteTrainer(trainer._id);

      await loadTrainers();
    } catch (err) {
      console.error(
        "Delete trainer error:",
        err
      );

      alert(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to delete trainer."
      );
    }
  };

  // -----------------------------------------
  // Trainer Created
  // -----------------------------------------

  const handleTrainerCreated = async () => {
    setShowAddModal(false);

    await loadTrainers();
  };

  // -----------------------------------------
  // Trainer Updated
  // -----------------------------------------

  const handleTrainerUpdated = async () => {
    setEditingTrainer(null);

    await loadTrainers();
  };

  // -----------------------------------------
  // Helpers
  // -----------------------------------------

  const getTrainerName = (trainer) => {
    const user = trainer.user || {};

    const name =
      `${user.firstName || ""} ${
        user.lastName || ""
      }`.trim();

    return name || "Unknown Trainer";
  };

  const getInitials = (trainer) => {
    const user = trainer.user || {};

    const first =
      user.firstName?.charAt(0) || "";

    const last =
      user.lastName?.charAt(0) || "";

    return (
      `${first}${last}`.toUpperCase() || "TR"
    );
  };

  const getStatusClasses = (status) => {
    switch (status) {
      case "active":
        return "bg-emerald-400/10 text-emerald-400 border-emerald-400/20";

      case "inactive":
        return "bg-zinc-400/10 text-zinc-400 border-zinc-500/20";

      case "suspended":
        return "bg-red-400/10 text-red-400 border-red-400/20";

      default:
        return "bg-zinc-400/10 text-zinc-400 border-zinc-500/20";
    }
  };

  const getAvailabilityClasses = (
    availability
  ) => {
    switch (availability) {
      case "available":
        return "bg-[#ff6500]/10 text-[#ff6500] border-[#ff6500]/20";

      case "busy":
        return "bg-amber-400/10 text-amber-400 border-amber-400/20";

      case "off":
        return "bg-zinc-400/10 text-zinc-400 border-zinc-500/20";

      case "on_leave":
        return "bg-purple-400/10 text-purple-400 border-purple-400/20";

      default:
        return "bg-zinc-400/10 text-zinc-400 border-zinc-500/20";
    }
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
            Loading trainers...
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
            Trainers unavailable
          </h2>

          <p className="text-zinc-400 mb-6">
            {error}
          </p>

          <button
            onClick={loadTrainers}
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

      {/* -------------------------------------
          Header
      -------------------------------------- */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">

        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#ff6500]/10 border border-[#ff6500]/20 flex items-center justify-center">
              <Dumbbell
                size={20}
                className="text-[#ff6500]"
              />
            </div>

            <span className="text-sm font-medium text-[#ff6500]">
              DYNAMICS GYM
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Trainers
          </h1>

          <p className="text-zinc-400 mt-1">
            Manage your gym's professional trainers.
          </p>
        </div>

        <div className="flex items-center gap-3">

          <button
            onClick={loadTrainers}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1d2027] border border-white/[0.06] hover:border-[#ff6500]/30 hover:bg-white/[0.06] transition text-sm"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() =>
              setShowAddModal(true)
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff6500] hover:bg-[#ff8133] text-white font-semibold transition"
          >
            <Plus size={18} />
            Add Trainer
          </button>

        </div>
      </div>

      {/* -------------------------------------
          Summary
      -------------------------------------- */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">

        <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-5">
          <p className="text-sm text-zinc-400">
            Total Trainers
          </p>

          <p className="text-2xl font-bold mt-2">
            {trainers.length}
          </p>
        </div>

        <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-5">
          <p className="text-sm text-zinc-400">
            Active
          </p>

          <p className="text-2xl font-bold mt-2 text-emerald-400">
            {
              trainers.filter(
                (trainer) =>
                  trainer.status === "active"
              ).length
            }
          </p>
        </div>

        <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-5">
          <p className="text-sm text-zinc-400">
            Available
          </p>

          <p className="text-2xl font-bold mt-2 text-[#ff6500]">
            {
              trainers.filter(
                (trainer) =>
                  trainer.availability ===
                  "available"
              ).length
            }
          </p>
        </div>

        <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-5">
          <p className="text-sm text-zinc-400">
            On Leave
          </p>

          <p className="text-2xl font-bold mt-2 text-purple-400">
            {
              trainers.filter(
                (trainer) =>
                  trainer.availability ===
                  "on_leave"
              ).length
            }
          </p>
        </div>

      </div>

      {/* -------------------------------------
          Filters
      -------------------------------------- */}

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
              placeholder="Search trainer..."
              className="w-full bg-[#15171c] border border-white/[0.06] rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-[#ff6500]/50 transition"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#ff6500]/50"
          >
            <option value="all">
              All Status
            </option>

            <option value="active">
              Active
            </option>

            <option value="inactive">
              Inactive
            </option>

            <option value="suspended">
              Suspended
            </option>
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) =>
              setAvailabilityFilter(
                e.target.value
              )
            }
            className="bg-[#15171c] border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#ff6500]/50"
          >
            <option value="all">
              All Availability
            </option>

            <option value="available">
              Available
            </option>

            <option value="busy">
              Busy
            </option>

            <option value="off">
              Off
            </option>

            <option value="on_leave">
              On Leave
            </option>
          </select>

        </div>
      </div>

      {/* -------------------------------------
          Trainer List
      -------------------------------------- */}

      {filteredTrainers.length === 0 ? (

        <div className="bg-[#1d2027] border border-white/[0.06] rounded-2xl p-12 text-center">

          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/[0.06] flex items-center justify-center">
            <Dumbbell
              size={28}
              className="text-zinc-500"
            />
          </div>

          <h2 className="text-lg font-semibold">
            No trainers found
          </h2>

          <p className="text-zinc-500 mt-2">
            Try changing your search or filters.
          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

          {filteredTrainers.map((trainer) => {

            const user = trainer.user || {};

            return (
              <div
                key={trainer._id}
                className="group bg-[#1d2027] border border-white/[0.06] rounded-2xl overflow-hidden hover:border-[#ff6500]/20 transition"
              >

                {/* Card */}

                <div className="p-5">

                  <div className="flex items-start justify-between">

                    <div className="flex items-center gap-3 min-w-0">

                      {trainer.profileImage ? (

                        <img
                          src={trainer.profileImage}
                          alt={getTrainerName(
                            trainer
                          )}
                          className="w-14 h-14 rounded-2xl object-cover"
                        />

                      ) : (

                        <div className="w-14 h-14 rounded-2xl bg-[#ff6500]/10 border border-[#ff6500]/20 flex items-center justify-center">
                          <span className="text-[#ff6500] font-bold">
                            {getInitials(
                              trainer
                            )}
                          </span>
                        </div>

                      )}

                      <div className="min-w-0">

                        <h3 className="font-semibold truncate">
                          {getTrainerName(
                            trainer
                          )}
                        </h3>

                        <p className="text-xs text-zinc-500 mt-1">
                          {trainer.trainerNumber ||
                            "No trainer number"}
                        </p>

                      </div>
                    </div>

                    {/* Menu */}

                    <div className="relative">

                      <button
                        onClick={() =>
                          setShowMenu(
                            showMenu ===
                              trainer._id
                              ? null
                              : trainer._id
                          )
                        }
                        className="p-2 rounded-lg hover:bg-white/[0.06] text-zinc-500 hover:text-white transition"
                      >
                        <MoreVertical
                          size={18}
                        />
                      </button>

                      {showMenu ===
                        trainer._id && (

                        <div className="absolute right-0 top-10 z-30 w-44 bg-[#15171c] border border-white/[0.06] rounded-xl shadow-xl overflow-hidden">

                          {/* View */}

                          <button
                            onClick={() => {
                              setSelectedTrainer(
                                trainer
                              );
                              setShowMenu(null);
                            }}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm hover:bg-white/[0.06] transition"
                          >
                            <Eye size={16} />
                            View Trainer
                          </button>

                          {/* Edit */}

                          <button
                            onClick={() => {
                              setEditingTrainer(
                                trainer
                              );
                              setShowMenu(null);
                            }}
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm hover:bg-white/[0.06] transition"
                          >
                            <Pencil size={16} />
                            Edit Trainer
                          </button>
                {/*schedule*/}

                          <button
  onClick={() => {
    setScheduleTrainer(trainer);
    setShowMenu(null);
  }}
  className="w-full px-4 py-3 flex items-center gap-3 text-sm hover:bg-white/[0.06] transition"
>
  <CalendarDays size={16} />
  Manage Schedule
</button>

                          {/* Delete */}

                          <button
                            onClick={() =>
                              handleDelete(
                                trainer
                              )
                            }
                            className="w-full px-4 py-3 flex items-center gap-3 text-sm text-red-400 hover:bg-red-500/10 transition"
                          >
                            <Trash2 size={16} />
                            Delete Trainer
                          </button>
          

                        </div>
                      )}

                    </div>
                  </div>

                  {/* Badges */}

                  <div className="flex flex-wrap gap-2 mt-4">

                    <span
                      className={`px-2.5 py-1 rounded-lg border text-xs capitalize ${getStatusClasses(
                        trainer.status
                      )}`}
                    >
                      {trainer.status}
                    </span>

                    <span
                      className={`px-2.5 py-1 rounded-lg border text-xs capitalize ${getAvailabilityClasses(
                        trainer.availability
                      )}`}
                    >
                      {trainer.availability?.replace(
                        "_",
                        " "
                      )}
                    </span>

                  </div>

                  {/* Specialization */}

                  <div className="flex items-center gap-3 mt-5">

                    <Award
                      size={17}
                      className="text-[#ff6500]"
                    />

                    <div>

                      <p className="text-xs text-zinc-500">
                        Specialization
                      </p>

                      <p className="text-sm mt-0.5">
                        {trainer.specialization ||
                          "Not specified"}
                      </p>

                    </div>
                  </div>

                  {/* Experience */}

                  <div className="flex items-center gap-3 mt-4">

                    <BriefcaseBusiness
                      size={17}
                      className="text-[#ff6500]"
                    />

                    <div>

                      <p className="text-xs text-zinc-500">
                        Experience
                      </p>

                      <p className="text-sm mt-0.5">
                        {trainer.experienceYears ??
                          0}{" "}
                        years
                      </p>

                    </div>
                  </div>

                  {/* Contact */}

                  <div className="border-t border-white/[0.06] mt-5 pt-4 space-y-3">

                    {(trainer.email ||
                      user.email) && (

                      <div className="flex items-center gap-3 text-sm text-zinc-400">

                        <Mail size={15} />

                        <span className="truncate">
                          {trainer.email ||
                            user.email}
                        </span>

                      </div>
                    )}

                    {(trainer.phone ||
                      user.phone) && (

                      <div className="flex items-center gap-3 text-sm text-zinc-400">

                        <Phone size={15} />

                        <span>
                          {trainer.phone ||
                            user.phone}
                        </span>

                      </div>
                    )}

                  </div>

                </div>

                {/* Footer */}

                <div className="border-t border-white/[0.06] px-5 py-4 flex items-center justify-between">

                  <div className="flex items-center gap-2 text-xs text-zinc-500">

                    <CalendarDays size={14} />

                    {trainer.schedule?.filter(
                      (day) => day.enabled
                    ).length || 0}{" "}
                    working days

                  </div>

                  <button
                    onClick={() =>
                      setSelectedTrainer(
                        trainer
                      )
                    }
                    className="text-sm text-[#ff6500] hover:text-[#ff8133] font-medium transition"
                  >
                    View details
                  </button>

                </div>

              </div>
            );
          })}

        </div>
      )}

     {/* =====================================
    ADD TRAINER MODAL
====================================== */}

<AddTrainerModal
  isOpen={showAddModal}
  onClose={() => setShowAddModal(false)}
  onSuccess={handleTrainerCreated}
/>


{/* =====================================
    EDIT TRAINER MODAL
====================================== */}

<EditTrainerModal
  isOpen={Boolean(editingTrainer)}
  trainer={editingTrainer}
  onClose={() => setEditingTrainer(null)}
  onUpdated={handleTrainerUpdated}
/>


{/* =====================================
    SCHEDULE MODAL
====================================== */}

{scheduleTrainer && (
  <TrainerScheduleModal
    trainer={scheduleTrainer}
    onClose={() => setScheduleTrainer(null)}
    onSuccess={(updatedTrainer) => {
      if (updatedTrainer) {
        setTrainers((prev) =>
          prev.map((trainer) =>
            trainer._id === updatedTrainer._id
              ? updatedTrainer
              : trainer
          )
        );

        setScheduleTrainer(updatedTrainer);
      } else {
        loadTrainers();
      }
    }}
  />
)}


{/* =====================================
    TRAINER DETAILS MODAL
====================================== */}

{selectedTrainer && (
  <div
    className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    onClick={() => setSelectedTrainer(null)}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#1d2027] border border-white/[0.06] rounded-2xl shadow-2xl"
    >

      {/* Header */}

      <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">

        <div>
          <h2 className="text-xl font-semibold">
            Trainer Details
          </h2>

          <p className="text-sm text-zinc-500 mt-1">
            {selectedTrainer.trainerNumber}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSelectedTrainer(null)}
          className="p-2 rounded-lg hover:bg-white/[0.06] transition"
        >
          <X size={20} />
        </button>

      </div>


      {/* Details */}

      <div className="p-6">

        <div className="flex items-center gap-4 mb-6">

          {selectedTrainer.profileImage ? (
            <img
              src={selectedTrainer.profileImage}
              alt=""
              className="w-20 h-20 rounded-2xl object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-[#ff6500]/10 flex items-center justify-center">
              <User
                size={30}
                className="text-[#ff6500]"
              />
            </div>
          )}

          <div>
            <h3 className="text-2xl font-bold">
              {getTrainerName(selectedTrainer)}
            </h3>

            <p className="text-zinc-400">
              {selectedTrainer.specialization || "Trainer"}
            </p>
          </div>

        </div>


        {/* Stats */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div className="bg-[#15171c] rounded-xl p-4">
            <p className="text-xs text-zinc-500">
              Experience
            </p>

            <p className="mt-1 font-medium">
              {selectedTrainer.experienceYears ?? 0} years
            </p>
          </div>


          <div className="bg-[#15171c] rounded-xl p-4">
            <p className="text-xs text-zinc-500">
              Employment
            </p>

            <p className="mt-1 font-medium capitalize">
              {selectedTrainer.employmentType?.replace(
                "_",
                " "
              ) || "Not specified"}
            </p>
          </div>


          <div className="bg-[#15171c] rounded-xl p-4">
            <p className="text-xs text-zinc-500">
              Compensation
            </p>

            <p className="mt-1 font-medium capitalize">
              {selectedTrainer.compensationType || "Not specified"}
            </p>
          </div>


          <div className="bg-[#15171c] rounded-xl p-4">
            <p className="text-xs text-zinc-500">
              Availability
            </p>

            <p className="mt-1 font-medium capitalize">
              {selectedTrainer.availability?.replace(
                "_",
                " "
              ) || "Not specified"}
            </p>
          </div>

        </div>


        {/* Contact */}

        {(selectedTrainer.email ||
          selectedTrainer.user?.email ||
          selectedTrainer.phone ||
          selectedTrainer.user?.phone) && (

          <div className="mt-5 bg-[#15171c] rounded-xl p-4 space-y-3">

            {(selectedTrainer.email ||
              selectedTrainer.user?.email) && (

              <div className="flex items-center gap-3 text-sm text-zinc-300">

                <Mail
                  size={16}
                  className="text-[#ff6500]"
                />

                <span>
                  {selectedTrainer.email ||
                    selectedTrainer.user?.email}
                </span>

              </div>
            )}


            {(selectedTrainer.phone ||
              selectedTrainer.user?.phone) && (

              <div className="flex items-center gap-3 text-sm text-zinc-300">

                <Phone
                  size={16}
                  className="text-[#ff6500]"
                />

                <span>
                  {selectedTrainer.phone ||
                    selectedTrainer.user?.phone}
                </span>

              </div>
            )}

          </div>
        )}


        {/* Bio */}

        {selectedTrainer.bio && (
          <div className="mt-5">

            <p className="text-xs text-zinc-500 mb-2">
              Bio
            </p>

            <p className="text-sm text-zinc-300 leading-6">
              {selectedTrainer.bio}
            </p>

          </div>
        )}


        {/* Certifications */}

        {selectedTrainer.certifications?.length > 0 && (
          <div className="mt-5">

            <p className="text-xs text-zinc-500 mb-3">
              Certifications
            </p>

            <div className="flex flex-wrap gap-2">

              {selectedTrainer.certifications.map(
                (certification, index) => (
                  <span
                    key={`${certification}-${index}`}
                    className="px-3 py-1.5 rounded-lg bg-[#ff6500]/10 border border-[#ff6500]/20 text-[#ff8133] text-sm"
                  >
                    {certification}
                  </span>
                )
              )}

            </div>

          </div>
        )}


        {/* Notes */}

        {selectedTrainer.notes && (
          <div className="mt-5">

            <p className="text-xs text-zinc-500 mb-2">
              Notes
            </p>

            <p className="text-sm text-zinc-300 leading-6">
              {selectedTrainer.notes}
            </p>

          </div>
        )}


        {/* Schedule */}

        {selectedTrainer.schedule?.length > 0 && (
          <div className="mt-6">

            <div className="flex items-center gap-2 mb-3">

              <CalendarDays
                size={16}
                className="text-[#ff6500]"
              />

              <p className="text-sm font-medium">
                Weekly Schedule
              </p>

            </div>

            <div className="space-y-2">

              {selectedTrainer.schedule.map((day) => (
                <div
                  key={day.day}
                  className="flex items-center justify-between bg-[#15171c] rounded-lg px-4 py-3"
                >

                  <span className="text-sm capitalize">
                    {day.day}
                  </span>

                  {day.enabled ? (
                    <span className="text-sm text-zinc-400">
                      {day.startTime} – {day.endTime}
                    </span>
                  ) : (
                    <span className="text-sm text-zinc-600">
                      Off
                    </span>
                  )}

                </div>
              ))}

            </div>

          </div>
        )}

      </div>


      {/* Footer */}

      <div className="border-t border-white/[0.06] px-6 py-4 flex justify-end">

        <button
          type="button"
          onClick={() => {
            setEditingTrainer(selectedTrainer);
            setSelectedTrainer(null);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff6500] hover:bg-[#ff8133] text-white font-semibold transition"
        >
          <Pencil size={16} />
          Edit Trainer
        </button>

      </div>

    </div>
  </div>
)}

    </div>
  );
};

export default Trainers;
