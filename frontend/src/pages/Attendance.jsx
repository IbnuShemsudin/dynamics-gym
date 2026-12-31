
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  DoorOpen,
  DoorClosed,
  Loader2,
  LogIn,
  LogOut,
  RefreshCw,
  Search,
  UserCheck,
  Users,
  X,
  QrCode,
} from "lucide-react";

import {
  checkInMember,
  checkOutMember,
  getAttendance,
  getTodayAttendance,
  getCurrentlyInside,
  qrCheckIn,
} from "../api/attendanceApi";

import { getMembers } from "../api/memberApi";

const Attendance = () => {
  // -----------------------------------------
  // State
  // -----------------------------------------

  const [attendance, setAttendance] = useState([]);
  const [todayStats, setTodayStats] = useState({
    totalCheckIns: 0,
    currentlyInside: 0,
    completedVisits: 0,
  });

  const [currentlyInside, setCurrentlyInside] =
    useState([]);

  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] =
    useState(false);

  const [actionLoading, setActionLoading] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Member search
  const [memberSearch, setMemberSearch] =
    useState("");

  const [selectedMember, setSelectedMember] =
    useState(null);

  const [showSuggestions, setShowSuggestions] =
    useState(false);

  const searchRef = useRef(null);

  // QR
  const [qrCode, setQrCode] = useState("");
  const [showQrInput, setShowQrInput] =
    useState(false);

  // Filters
  const [statusFilter, setStatusFilter] =
    useState("");

  const [dateFilter, setDateFilter] =
    useState("today");

  // -----------------------------------------
  // Load dashboard attendance data
  // -----------------------------------------

  const loadAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        attendanceResponse,
        todayResponse,
        insideResponse,
      ] = await Promise.all([
        getAttendance({
          status: statusFilter || undefined,
          ...(dateFilter === "today"
            ? {
                startDate: getTodayDate(),
                endDate: getTodayDate(),
              }
            : {}),
        }),
        getTodayAttendance(),
        getCurrentlyInside(),
      ]);

      console.log(
        "ATTENDANCE RESPONSE:",
        attendanceResponse
      );

      console.log(
        "TODAY RESPONSE:",
        todayResponse
      );

      console.log(
        "CURRENTLY INSIDE RESPONSE:",
        insideResponse
      );

      setAttendance(
        attendanceResponse?.data?.attendance ||
          []
      );

      setTodayStats(
        todayResponse?.data?.statistics || {
          totalCheckIns: 0,
          currentlyInside: 0,
          completedVisits: 0,
        }
      );

      setCurrentlyInside(
        insideResponse?.data?.members || []
      );
    } catch (err) {
      console.error(
        "ATTENDANCE LOAD ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load attendance."
      );
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------
  // Load members
  // -----------------------------------------

  const loadMembers = async () => {
    try {
      setMembersLoading(true);

      const response = await getMembers();

      console.log(
        "MEMBERS RESPONSE:",
        response
      );

      const data =
        response?.data?.members ||
        response?.data ||
        [];

      setMembers(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      console.error(
        "MEMBERS LOAD ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to load members."
      );
    } finally {
      setMembersLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  useEffect(() => {
    loadAttendance();
  }, [statusFilter, dateFilter]);

  // -----------------------------------------
  // Close autocomplete when clicking outside
  // -----------------------------------------

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // -----------------------------------------
  // Clear notifications
  // -----------------------------------------

  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [success]);

  // -----------------------------------------
  // Member search
  // -----------------------------------------

  const filteredMembers = useMemo(() => {
    const search =
      memberSearch.trim().toLowerCase();

    if (!search) {
      return members.slice(0, 8);
    }

    return members
      .filter((member) => {
        const user =
          member.user || {};

        const fullName =
          `${user.firstName || ""} ${
            user.lastName || ""
          }`.toLowerCase();

        const email =
          user.email?.toLowerCase() || "";

        const phone =
          user.phone?.toLowerCase() || "";

        const memberNumber =
          member.memberNumber
            ?.toLowerCase() || "";

        const qr =
          member.qrCode?.toLowerCase() || "";

        return (
          fullName.includes(search) ||
          email.includes(search) ||
          phone.includes(search) ||
          memberNumber.includes(search) ||
          qr.includes(search)
        );
      })
      .slice(0, 8);
  }, [members, memberSearch]);

  // -----------------------------------------
  // Select member
  // -----------------------------------------

  const handleSelectMember = (member) => {
    setSelectedMember(member);
    setMemberSearch(
      getMemberName(member)
    );
    setShowSuggestions(false);
    setError("");
  };

  // -----------------------------------------
  // Clear selected member
  // -----------------------------------------

  const clearSelectedMember = () => {
    setSelectedMember(null);
    setMemberSearch("");
  };

  // -----------------------------------------
  // Check in
  // -----------------------------------------

  const handleCheckIn = async () => {
    if (!selectedMember?._id) {
      setError(
        "Please select a member first."
      );
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const response =
        await checkInMember({
          memberId:
            selectedMember._id,
          method: "reception",
        });

      console.log(
        "CHECK-IN RESPONSE:",
        response
      );

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Unable to check in member."
        );
      }

      setSuccess(
        `${getMemberName(
          selectedMember
        )} checked in successfully.`
      );

      clearSelectedMember();

      await loadAttendance();
    } catch (err) {
      console.error(
        "CHECK-IN ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to check in member."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // -----------------------------------------
  // Check out
  // -----------------------------------------

  const handleCheckOut = async (
    memberId,
    memberName
  ) => {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const response =
        await checkOutMember({
          memberId,
        });

      console.log(
        "CHECK-OUT RESPONSE:",
        response
      );

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Unable to check out member."
        );
      }

      const duration =
        response?.data
          ?.durationMinutes;

      setSuccess(
        duration !== undefined
          ? `${memberName} checked out successfully. Visit duration: ${formatDuration(
              duration
            )}.`
          : `${memberName} checked out successfully.`
      );

      await loadAttendance();
    } catch (err) {
      console.error(
        "CHECK-OUT ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to check out member."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // -----------------------------------------
  // QR check-in
  // -----------------------------------------

  const handleQrCheckIn = async (event) => {
    event?.preventDefault();

    if (!qrCode.trim()) {
      setError(
        "Enter or scan a member QR code."
      );
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const response =
        await qrCheckIn(
          qrCode.trim()
        );

      console.log(
        "QR CHECK-IN RESPONSE:",
        response
      );

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Unable to process QR check-in."
        );
      }

      const member =
        response?.data?.attendance
          ?.member;

      setSuccess(
        member
          ? `${getMemberName(
              member
            )} checked in successfully.`
          : "QR check-in successful."
      );

      setQrCode("");
      setShowQrInput(false);

      await loadAttendance();
    } catch (err) {
      console.error(
        "QR CHECK-IN ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to process QR check-in."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // -----------------------------------------
  // Loading
  // -----------------------------------------

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-76px)] bg-[#111318] text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2
            size={36}
            className="animate-spin text-[#ff6500]"
          />

          <p className="text-sm text-zinc-400">
            Loading attendance...
          </p>
        </div>
      </div>
    );
  }

  // -----------------------------------------
  // Render
  // -----------------------------------------

  return (
    <div className="min-h-[calc(100vh-76px)] bg-[#111318] text-white p-4 sm:p-6 lg:p-8">

      {/* ---------------------------------
          Header
      --------------------------------- */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">

        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#ff6500]/10 border border-[#ff6500]/20 flex items-center justify-center">
              <DoorOpen
                size={20}
                className="text-[#ff6500]"
              />
            </div>

            <span className="text-sm font-semibold tracking-wide text-[#ff6500]">
              DYNAMICS GYM
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Attendance
          </h1>

          <p className="mt-1 text-zinc-400">
            Manage member check-ins,
            check-outs and gym occupancy.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          <button
            onClick={() =>
              setShowQrInput(
                (value) => !value
              )
            }
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.06] bg-[#1d2027] px-4 py-2.5 text-sm font-medium transition hover:border-[#ff6500]/30 hover:bg-white/[0.06]"
          >
            <QrCode
              size={17}
              className="text-[#ff6500]"
            />

            QR Check-in
          </button>

          <button
            onClick={loadAttendance}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.06] bg-[#1d2027] px-4 py-2.5 text-sm font-medium transition hover:border-[#ff6500]/30 hover:bg-white/[0.06] disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                loading
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh
          </button>

        </div>

      </div>

      {/* ---------------------------------
          Notifications
      --------------------------------- */}

      {error && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">

          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <div className="flex-1">
            <p className="text-sm font-medium text-red-300">
              Attendance Error
            </p>

            <p className="mt-1 text-xs text-red-400/80">
              {error}
            </p>
          </div>

          <button
            onClick={() => setError("")}
            className="text-red-400 hover:text-white"
          >
            <X size={16} />
          </button>

        </div>
      )}

      {success && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">

          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0 text-emerald-400"
          />

          <div className="flex-1">
            <p className="text-sm font-medium text-emerald-300">
              Success
            </p>

            <p className="mt-1 text-xs text-emerald-400/80">
              {success}
            </p>
          </div>

          <button
            onClick={() => setSuccess("")}
            className="text-emerald-400 hover:text-white"
          >
            <X size={16} />
          </button>

        </div>
      )}

      {/* ---------------------------------
          QR Check-in
      --------------------------------- */}

      {showQrInput && (
        <div className="mb-6 rounded-2xl border border-[#ff6500]/10 bg-[#1d2027] p-5">

          <div className="flex items-center justify-between gap-4 mb-4">

            <div>
              <h2 className="font-semibold">
                QR Code Check-in
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Scan a member QR code or enter
                the code manually.
              </p>
            </div>

            <button
              onClick={() =>
                setShowQrInput(false)
              }
              className="text-zinc-500 hover:text-white"
            >
              <X size={18} />
            </button>

          </div>

          <form
            onSubmit={handleQrCheckIn}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">

              <QrCode
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
              />

              <input
                value={qrCode}
                onChange={(event) =>
                  setQrCode(
                    event.target.value
                  )
                }
                autoFocus
                placeholder="Enter member QR code..."
                className="w-full rounded-xl border border-white/[0.06] bg-[#15171c] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-[#ff6500]/30"
              />

            </div>

            <button
              type="submit"
              disabled={
                actionLoading
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ff6500] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#ff8133] disabled:opacity-50"
            >
              {actionLoading ? (
                <Loader2
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <LogIn size={17} />
              )}

              Check In
            </button>
          </form>

        </div>
      )}

      {/* ---------------------------------
          Check-in panel
      --------------------------------- */}

      <div className="mb-8 rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 sm:p-6">

        <div className="flex flex-col lg:flex-row lg:items-end gap-5">

          <div className="flex-1">

            <div className="flex items-center gap-2 mb-3">

              <UserCheck
                size={18}
                className="text-[#ff6500]"
              />

              <div>
                <h2 className="font-semibold">
                  Member Check-in
                </h2>

                <p className="text-xs text-zinc-500">
                  Search by name, email,
                  phone or member number.
                </p>
              </div>

            </div>

            {/* Search */}

            <div
              ref={searchRef}
              className="relative"
            >

              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
              />

              <input
                value={memberSearch}
                onChange={(event) => {
                  setMemberSearch(
                    event.target.value
                  );

                  setSelectedMember(
                    null
                  );

                  setShowSuggestions(
                    true
                  );
                }}
                onFocus={() =>
                  setShowSuggestions(
                    true
                  )
                }
                placeholder={
                  membersLoading
                    ? "Loading members..."
                    : "Search member..."
                }
                disabled={
                  membersLoading
                }
                className="w-full rounded-xl border border-white/[0.06] bg-[#15171c] py-3.5 pl-11 pr-11 text-sm text-white outline-none transition placeholder:text-zinc-700 focus:border-[#ff6500]/30"
              />

              {memberSearch && (
                <button
                  type="button"
                  onClick={
                    clearSelectedMember
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 transition hover:text-white"
                >
                  <X size={17} />
                </button>
              )}

              {/* Autocomplete */}

              {showSuggestions &&
                !selectedMember && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-white/[0.06] bg-[#1d2027] shadow-2xl">

                    {membersLoading ? (
                      <div className="flex items-center justify-center gap-2 p-5 text-sm text-zinc-500">
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />

                        Loading members...
                      </div>
                    ) : filteredMembers.length ===
                      0 ? (
                      <div className="p-5 text-center">
                        <Users
                          size={22}
                          className="mx-auto mb-2 text-zinc-700"
                        />

                        <p className="text-sm text-zinc-500">
                          No members found.
                        </p>

                        {memberSearch && (
                          <p className="mt-1 text-xs text-zinc-700">
                            Try another name,
                            email or member
                            number.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="max-h-80 overflow-y-auto">

                        {filteredMembers.map(
                          (member) => {
                            const user =
                              member.user ||
                              {};

                            return (
                              <button
                                key={
                                  member._id
                                }
                                type="button"
                                onClick={() =>
                                  handleSelectMember(
                                    member
                                  )
                                }
                                className="flex w-full items-center gap-3 border-b border-white/[0.06]/70 px-4 py-3 text-left transition last:border-b-0 hover:bg-white/[0.06]"
                              >

                                {/* Avatar */}

                                {member.profileImage ||
                                user.profileImage ? (
                                  <img
                                    src={
                                      member.profileImage ||
                                      user.profileImage
                                    }
                                    alt={getMemberName(
                                      member
                                    )}
                                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ff6500]/10 text-xs font-bold text-[#ff6500]">
                                    {getInitials(
                                      member
                                    )}
                                  </div>
                                )}

                                {/* Member */}

                                <div className="min-w-0 flex-1">

                                  <p className="truncate text-sm font-semibold text-white">
                                    {getMemberName(
                                      member
                                    )}
                                  </p>

                                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-zinc-500">

                                    {member.memberNumber && (
                                      <span>
                                        #
                                        {
                                          member.memberNumber
                                        }
                                      </span>
                                    )}

                                    {user.phone && (
                                      <span>
                                        {
                                          user.phone
                                        }
                                      </span>
                                    )}

                                    {user.email && (
                                      <span className="truncate">
                                        {
                                          user.email
                                        }
                                      </span>
                                    )}

                                  </div>

                                </div>

                                <UserCheck
                                  size={16}
                                  className="shrink-0 text-zinc-700"
                                />

                              </button>
                            );
                          }
                        )}

                      </div>
                    )}

                  </div>
                )}

            </div>

          </div>

          {/* Selected member */}

          {selectedMember && (
            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#ff6500]/10 bg-[#ff6500]/5 px-4 py-3 lg:min-w-[280px]">

              {selectedMember.profileImage ||
              selectedMember.user
                ?.profileImage ? (
                <img
                  src={
                    selectedMember.profileImage ||
                    selectedMember.user
                      ?.profileImage
                  }
                  alt={getMemberName(
                    selectedMember
                  )}
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ff6500]/10 text-xs font-bold text-[#ff6500]">
                  {getInitials(
                    selectedMember
                  )}
                </div>
              )}

              <div className="min-w-0 flex-1">

                <p className="truncate text-sm font-semibold text-white">
                  {getMemberName(
                    selectedMember
                  )}
                </p>

                <p className="mt-1 text-[10px] text-[#ff6500]">
                  Member selected
                </p>

              </div>

              <button
                type="button"
                onClick={
                  clearSelectedMember
                }
                className="text-zinc-600 hover:text-white"
              >
                <X size={16} />
              </button>

            </div>
          )}

          {/* Check-in button */}

          <button
            onClick={handleCheckIn}
            disabled={
              !selectedMember ||
              actionLoading
            }
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#ff6500] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#ff8133] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {actionLoading ? (
              <Loader2
                size={18}
                className="animate-spin"
              />
            ) : (
              <LogIn size={18} />
            )}

            Check In Member
          </button>

        </div>

      </div>

      {/* ---------------------------------
          Statistics
      --------------------------------- */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">

        <StatCard
          title="Today's Check-ins"
          value={
            todayStats.totalCheckIns
          }
          description="Total visits today"
          icon={DoorOpen}
          iconClass="text-[#ff6500]"
          bgClass="bg-[#ff6500]/10"
        />

        <StatCard
          title="Currently Inside"
          value={
            todayStats.currentlyInside
          }
          description="Members in gym"
          icon={Activity}
          iconClass="text-emerald-400"
          bgClass="bg-emerald-400/10"
        />

        <StatCard
          title="Checked Out"
          value={
            todayStats.completedVisits
          }
          description="Completed visits"
          icon={DoorClosed}
          iconClass="text-orange-400"
          bgClass="bg-orange-400/10"
        />

        <StatCard
          title="Gym Occupancy"
          value={
            todayStats.totalCheckIns
              ? `${Math.round(
                  (todayStats.currentlyInside /
                    todayStats.totalCheckIns) *
                    100
                )}%`
              : "0%"
          }
          description="Current vs today's visits"
          icon={Users}
          iconClass="text-purple-400"
          bgClass="bg-purple-400/10"
        />

      </div>

      {/* ---------------------------------
          Currently inside
      --------------------------------- */}

      <div className="mb-6 rounded-2xl border border-white/[0.06] bg-[#1d2027] overflow-hidden">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/[0.06] p-5">

          <div>
            <h2 className="text-lg font-semibold">
              Currently Inside
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Members currently training
              at the gym.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-lg bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-400">

            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />

            {currentlyInside.length} inside

          </div>

        </div>

        {currentlyInside.length === 0 ? (
          <div className="p-10 text-center">

            <Activity
              size={32}
              className="mx-auto mb-3 text-zinc-700"
            />

            <p className="text-zinc-500">
              Nobody is currently inside
              the gym.
            </p>

          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">

            {currentlyInside.map(
              (item) => {
                const member =
                  item.member || {};

                const user =
                  member.user || {};

                const memberName =
                  getMemberName(member);

                return (
                  <div
                    key={
                      item.attendanceId
                    }
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 transition hover:bg-white/[0.06]/30"
                  >

                    <div className="flex items-center gap-3 min-w-0">

                      {member.profileImage ||
                      user.profileImage ? (
                        <img
                          src={
                            member.profileImage ||
                            user.profileImage
                          }
                          alt={memberName}
                          className="h-11 w-11 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ff6500]/10 text-xs font-bold text-[#ff6500]">
                          {getInitials(
                            member
                          )}
                        </div>
                      )}

                      <div className="min-w-0">

                        <p className="truncate text-sm font-semibold">
                          {memberName}
                        </p>

                        <p className="mt-1 text-xs text-zinc-500">
                          {member.memberNumber
                            ? `#${member.memberNumber}`
                            : "Member"}
                        </p>

                      </div>

                    </div>

                    <div className="flex flex-wrap items-center gap-4 sm:justify-end">

                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <Clock
                          size={15}
                          className="text-[#ff6500]"
                        />

                        {formatDuration(
                          item.durationMinutes
                        )}
                      </div>

                      <div className="text-xs text-zinc-500">
                        In at{" "}
                        {formatTime(
                          item.checkIn
                        )}
                      </div>

                      <button
                        disabled={
                          actionLoading
                        }
                        onClick={() =>
                          handleCheckOut(
                            member._id,
                            memberName
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-red-500/10 bg-red-500/5 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                      >
                        <LogOut size={15} />
                        Check Out
                      </button>

                    </div>

                  </div>
                );
              }
            )}

          </div>
        )}

      </div>

      {/* ---------------------------------
          Attendance History
      --------------------------------- */}

      <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] overflow-hidden">

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-white/[0.06] p-5">

          <div>
            <h2 className="text-lg font-semibold">
              Attendance History
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Recent member visits.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">

            {/* Date */}

            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(
                  event.target.value
                )
              }
              className="rounded-lg border border-white/[0.06] bg-[#15171c] px-3 py-2 text-xs text-zinc-300 outline-none focus:border-[#ff6500]/30"
            >
              <option value="today">
                Today
              </option>

              <option value="all">
                All Time
              </option>
            </select>

            {/* Status */}

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
              className="rounded-lg border border-white/[0.06] bg-[#15171c] px-3 py-2 text-xs text-zinc-300 outline-none focus:border-[#ff6500]/30"
            >
              <option value="">
                All Status
              </option>

              <option value="checked_in">
                Checked In
              </option>

              <option value="checked_out">
                Checked Out
              </option>
            </select>

          </div>

        </div>

        {attendance.length === 0 ? (
          <div className="p-12 text-center">

            <CalendarDays
              size={34}
              className="mx-auto mb-3 text-zinc-700"
            />

            <p className="text-zinc-500">
              No attendance records found.
            </p>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[760px]">

              <thead>
                <tr className="border-b border-white/[0.06] text-left">

                  <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-zinc-600">
                    Member
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-zinc-600">
                    Check-in
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-zinc-600">
                    Check-out
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-zinc-600">
                    Duration
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-zinc-600">
                    Method
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-zinc-600">
                    Status
                  </th>

                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">

                {attendance.map(
                  (item) => {
                    const member =
                      item.member || {};

                    return (
                      <tr
                        key={item._id}
                        className="transition hover:bg-white/[0.06]/30"
                      >

                        {/* Member */}

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">

                            {member.profileImage ||
                            member.user
                              ?.profileImage ? (
                              <img
                                src={
                                  member.profileImage ||
                                  member.user
                                    ?.profileImage
                                }
                                alt={getMemberName(
                                  member
                                )}
                                className="h-9 w-9 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff6500]/10 text-[10px] font-bold text-[#ff6500]">
                                {getInitials(
                                  member
                                )}
                              </div>
                            )}

                            <div>
                              <p className="text-sm font-medium">
                                {getMemberName(
                                  member
                                )}
                              </p>

                              <p className="mt-1 text-[10px] text-zinc-600">
                                {member.memberNumber
                                  ? `#${member.memberNumber}`
                                  : ""}
                              </p>
                            </div>

                          </div>

                        </td>

                        {/* Check in */}

                        <td className="px-5 py-4">

                          <p className="text-xs text-zinc-300">
                            {formatDateTime(
                              item.checkIn
                            )}
                          </p>

                        </td>

                        {/* Check out */}

                        <td className="px-5 py-4">

                          <p className="text-xs text-zinc-300">
                            {item.checkOut
                              ? formatDateTime(
                                  item.checkOut
                                )
                              : "—"}
                          </p>

                        </td>

                        {/* Duration */}

                        <td className="px-5 py-4">

                          <p className="text-xs text-zinc-400">
                            {item.checkOut
                              ? formatDuration(
                                  Math.round(
                                    (new Date(
                                      item.checkOut
                                    ) -
                                      new Date(
                                        item.checkIn
                                      )) /
                                      60000
                                  )
                                )
                              : "In progress"}
                          </p>

                        </td>

                        {/* Method */}

                        <td className="px-5 py-4">

                          <span className="rounded-lg bg-white/[0.06] px-2.5 py-1.5 text-[10px] font-medium capitalize text-zinc-400">
                            {formatMethod(
                              item.checkInMethod
                            )}
                          </span>

                        </td>

                        {/* Status */}

                        <td className="px-5 py-4">

                          <StatusBadge
                            status={
                              item.status
                            }
                          />

                        </td>

                      </tr>
                    );
                  }
                )}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
};

// -----------------------------------------
// Stat Card
// -----------------------------------------

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
  bgClass,
}) => (
  <div className="group rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 transition hover:border-[#ff6500]/20">

    <div className="flex items-start justify-between">

      <div>
        <p className="text-sm text-zinc-400">
          {title}
        </p>

        <p className="mt-2 text-2xl font-bold text-white">
          {value}
        </p>

        <p className="mt-2 text-xs text-zinc-600">
          {description}
        </p>
      </div>

      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl ${bgClass}`}
      >
        <Icon
          size={21}
          className={iconClass}
        />
      </div>

    </div>

  </div>
);

// -----------------------------------------
// Status Badge
// -----------------------------------------

const StatusBadge = ({
  status,
}) => {
  const styles = {
    checked_in:
      "bg-emerald-400/10 text-emerald-400",
    checked_out:
      "bg-white/[0.06] text-zinc-400",
  };

  return (
    <span
      className={`inline-flex rounded-lg px-2.5 py-1.5 text-[10px] font-semibold capitalize ${
        styles[status] ||
        "bg-white/[0.06] text-zinc-400"
      }`}
    >
      {formatMethod(status)}
    </span>
  );
};

// -----------------------------------------
// Helpers
// -----------------------------------------

const getMemberName = (
  member
) => {
  const user =
    member?.user || {};

  return (
    `${user.firstName || ""} ${
      user.lastName || ""
    }`.trim() ||
    member?.name ||
    "Unknown Member"
  );
};

const getInitials = (
  member
) => {
  const user =
    member?.user || {};

  const first =
    user.firstName?.[0] || "";

  const last =
    user.lastName?.[0] || "";

  return (
    `${first}${last}`.toUpperCase() ||
    "M"
  );
};

const getTodayDate = () => {
  const date = new Date();

  const year =
    date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDateTime = (
  value
) => {
  if (!value) return "—";

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }
  ).format(date);
};

const formatTime = (
  value
) => {
  if (!value) return "—";

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-US",
    {
      hour: "numeric",
      minute: "2-digit",
    }
  ).format(date);
};

const formatDuration = (
  minutes
) => {
  if (
    minutes === null ||
    minutes === undefined ||
    Number.isNaN(Number(minutes))
  ) {
    return "—";
  }

  const total =
    Math.max(
      0,
      Number(minutes)
    );

  const hours =
    Math.floor(total / 60);

  const mins =
    total % 60;

  if (hours === 0) {
    return `${mins} min`;
  }

  if (mins === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${mins}m`;
};

const formatMethod = (
  value = ""
) =>
  value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );

export default Attendance;
