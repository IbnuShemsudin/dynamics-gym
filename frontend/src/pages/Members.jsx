import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Archive,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Eye,
  HeartPulse,
  LayoutGrid,
  List,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
} from "lucide-react";

import MemberModal from "../components/members/MemberModal";
import MemberSuccessModal from "../components/members/MemberSuccessModal";
import {
  archiveMember,
  createMember,
  getMembers,
  updateMember,
} from "../api/memberApi";

const PAGE_SIZE = 12;

const STATUS_META = {
  active: {
    label: "Active",
    pill: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    dot: "bg-emerald-400",
  },
  inactive: {
    label: "Inactive",
    pill: "border-zinc-500/20 bg-zinc-500/10 text-zinc-400",
    dot: "bg-zinc-400",
  },
  suspended: {
    label: "Suspended",
    pill: "border-rose-500/20 bg-rose-500/10 text-rose-400",
    dot: "bg-rose-400",
  },
  expired: {
    label: "Expired",
    pill: "border-amber-500/20 bg-amber-500/10 text-amber-400",
    dot: "bg-amber-400",
  },
};

const formatDate = (date) => {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatGoal = (goal) => {
  if (!goal) return "General fitness";
  return String(goal)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const getInitials = (firstName = "", lastName = "") =>
  `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase() || "M";

const getBmi = (heightCm, weightKg) => {
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!Number.isFinite(h) || !Number.isFinite(w) || h <= 0 || w <= 0) {
    return null;
  }
  const hm = h / 100;
  return (w / (hm * hm)).toFixed(1);
};

const getMemberName = (member) => {
  const user = member?.user || {};
  const full = `${user.firstName || ""} ${user.lastName || ""}`.trim();
  return full || "Unknown Member";
};

const exportMembersCsv = (members) => {
  const headers = [
    "Member ID",
    "First Name",
    "Last Name",
    "Email",
    "Phone",
    "Status",
    "Goal",
    "City",
    "Joined",
  ];

  const escape = (val) => {
    const str = String(val ?? "");
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = members.map((m) => {
    const u = m.user || {};
    return [
      m.memberNumber || "",
      u.firstName || "",
      u.lastName || "",
      u.email || "",
      u.phone || "",
      m.status || "",
      formatGoal(m.fitnessProfile?.goal),
      m.city || "",
      m.joinedAt ? formatDate(m.joinedAt) : "",
    ]
      .map(escape)
      .join(",");
  });

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `dynamics-members-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

const StatusBadge = ({ status }) => {
  const meta = STATUS_META[status] || STATUS_META.inactive;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
};

const Avatar = ({ member, size = "md" }) => {
  const user = member?.user || {};
  const src = member?.profileImage || user.profileImage;
  const initials = getInitials(user.firstName, user.lastName);
  const sizeClass =
    size === "lg"
      ? "h-12 w-12 text-sm"
      : size === "sm"
      ? "h-9 w-9 text-xs"
      : "h-10 w-10 text-xs";

  if (src) {
    return (
      <img
        src={src}
        alt={getMemberName(member)}
        className={`${sizeClass} shrink-0 rounded-full object-cover ring-2 ring-white/[0.08]`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ff6500]/25 to-[#ff6500]/5 font-bold text-[#ff8133] ring-1 ring-[#ff6500]/25`}
    >
      {initials}
    </div>
  );
};

const LoadingState = ({ viewMode }) =>
  viewMode === "grid" ? (
    <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="h-44 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.025]"
        />
      ))}
    </div>
  ) : (
    <div className="space-y-2.5 p-5">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="h-16 animate-pulse rounded-xl bg-white/[0.03]"
        />
      ))}
    </div>
  );

const Members = () => {
  const navigate = useNavigate();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== "undefined" && window.innerWidth < 768
      ? "grid"
      : "table"
  );
  const [page, setPage] = useState(1);

  const [selectedMember, setSelectedMember] = useState(null);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [modalError, setModalError] = useState("");
  const [saving, setSaving] = useState(false);

  const [archiveTarget, setArchiveTarget] = useState(null);
  const [archiving, setArchiving] = useState(false);

  const [successData, setSuccessData] = useState(null);
  const [copiedId, setCopiedId] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const reloadMembers = useCallback(async (isRefresh = true) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");

      const result = await getMembers();
      const data =
        result?.data?.members ||
        result?.data ||
        result?.members ||
        [];

      setMembers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load members."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadInitial = async () => {
      try {
        const result = await getMembers();
        if (cancelled) return;

        const data =
          result?.data?.members ||
          result?.data ||
          result?.members ||
          [];

        setMembers(Array.isArray(data) ? data : []);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load members."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadInitial();

    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(() => {
    const map = {
      all: members.length,
      active: 0,
      inactive: 0,
      suspended: 0,
      expired: 0,
    };
    for (const m of members) {
      if (m.status in map) map[m.status] += 1;
    }
    return map;
  }, [members]);

  const activeRate = counts.all > 0 ? Math.round((counts.active / counts.all) * 100) : 0;

  const filteredMembers = useMemo(() => {
    const query = search.toLowerCase().trim();

    const filtered = members.filter((member) => {
      const user = member?.user || {};
      const fullName = `${user.firstName || ""} ${user.lastName || ""}`.toLowerCase();
      const email = (user.email || "").toLowerCase();
      const phone = (user.phone || member.phone || "").toLowerCase();
      const memberNumber = (member.memberNumber || "").toLowerCase();
      const city = (member.city || "").toLowerCase();

      const matchesSearch =
        !query ||
        fullName.includes(query) ||
        email.includes(query) ||
        phone.includes(query) ||
        memberNumber.includes(query) ||
        city.includes(query);

      const matchesStatus = status === "all" || member.status === status;

      return matchesSearch && matchesStatus;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.joinedAt || a.createdAt || 0) - new Date(b.joinedAt || b.createdAt || 0);
      }
      if (sortBy === "name_asc") {
        return getMemberName(a).localeCompare(getMemberName(b));
      }
      if (sortBy === "name_desc") {
        return getMemberName(b).localeCompare(getMemberName(a));
      }
      return new Date(b.joinedAt || b.createdAt || 0) - new Date(a.joinedAt || a.createdAt || 0);
    });

    return sorted;
  }, [members, search, status, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedMembers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredMembers.slice(start, start + PAGE_SIZE);
  }, [filteredMembers, currentPage]);

  const handleCopyMemberNumber = async (memberNumber) => {
    if (!memberNumber) return;
    try {
      await navigator.clipboard.writeText(memberNumber);
      setCopiedId(memberNumber);
      showToast(`Copied ${memberNumber}`);
      setTimeout(() => setCopiedId(""), 1600);
    } catch {
      showToast("Could not copy member ID.", "error");
    }
  };

  const handleOpenCreate = () => {
    setEditingMember(null);
    setModalError("");
    setShowMemberModal(true);
  };

  const handleOpenEdit = (member) => {
    setSelectedMember(null);
    setEditingMember(member);
    setModalError("");
    setShowMemberModal(true);
  };

  const handleCreateMember = async (data) => {
    try {
      setSaving(true);
      setModalError("");

      const response = await createMember(data);
      await reloadMembers(true);

      setShowMemberModal(false);
      setEditingMember(null);

      setSuccessData({
        member: response?.data?.member,
        temporaryPassword: response?.data?.temporaryPassword,
      });
      showToast("Member account created.");
    } catch (err) {
      setModalError(
        err?.response?.data?.message || "Unable to create member."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateMember = async (data) => {
    try {
      setSaving(true);
      setModalError("");

      await updateMember(editingMember._id, data);
      setShowMemberModal(false);
      setEditingMember(null);

      await reloadMembers(true);
      showToast("Member profile updated.");
    } catch (err) {
      setModalError(
        err?.response?.data?.message || "Failed to update member."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmArchive = async () => {
    if (!archiveTarget) return;

    try {
      setArchiving(true);
      await archiveMember(archiveTarget._id);
      const name = getMemberName(archiveTarget);
      setArchiveTarget(null);
      setSelectedMember(null);
      await reloadMembers(true);
      showToast(`${name} archived.`);
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Failed to archive member.",
        "error"
      );
    } finally {
      setArchiving(false);
    }
  };

  const statusTabs = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "inactive", label: "Inactive" },
    { key: "suspended", label: "Suspended" },
    { key: "expired", label: "Expired" },
  ];

  const hasActiveFilters = search.trim() !== "" || status !== "all";

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-20 left-4 right-4 z-[140] flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-2xl backdrop-blur-md sm:left-auto sm:right-5 lg:bottom-5 ${
            toast.type === "error"
              ? "border-rose-500/30 bg-[#1d2027]/95 text-rose-300"
              : "border-emerald-500/30 bg-[#1d2027]/95 text-emerald-300"
          }`}
        >
          {toast.type === "error" ? (
            <AlertTriangle size={15} />
          ) : (
            <CheckCircle2 size={15} />
          )}
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff6500]/25 bg-[#ff6500]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#ff8133]">
              <Users size={12} />
              Member Directory
            </span>
            <span className="text-xs text-zinc-500">
              {counts.all} registered
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Members
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Search, manage, and review every member profile in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (filteredMembers.length === 0) return;
              exportMembersCsv(filteredMembers);
              showToast(`Exported ${filteredMembers.length} member(s).`);
            }}
            disabled={filteredMembers.length === 0}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#1d2027] px-3.5 text-xs font-medium text-zinc-300 transition hover:border-white/[0.16] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={14} />
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => reloadMembers(true)}
            disabled={refreshing}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#1d2027] px-3.5 text-xs font-medium text-zinc-300 transition hover:border-[#ff6500]/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#ff6500] px-4 text-xs font-bold text-white shadow-lg shadow-orange-500/15 transition hover:bg-[#ff8133]"
          >
            <Plus size={15} />
            Add Member
          </button>
        </div>
      </div>

      {/* Interactive Stat Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <StatCard
          label="Total Members"
          value={counts.all}
          hint={`${activeRate}% active rate`}
          icon={Users}
          active={status === "all"}
          accent="orange"
          onClick={() => {
            setStatus("all");
            setPage(1);
          }}
        />
        <StatCard
          label="Active"
          value={counts.active}
          hint="Currently in good standing"
          icon={UserCheck}
          active={status === "active"}
          accent="emerald"
          onClick={() => {
            setStatus("active");
            setPage(1);
          }}
        />
        <StatCard
          label="Inactive"
          value={counts.inactive}
          hint="Need re-engagement"
          icon={UserX}
          active={status === "inactive"}
          accent="zinc"
          onClick={() => {
            setStatus("inactive");
            setPage(1);
          }}
        />
        <StatCard
          label="Attention"
          value={counts.suspended + counts.expired}
          hint={`${counts.suspended} suspended · ${counts.expired} expired`}
          icon={ShieldAlert}
          active={status === "suspended" || status === "expired"}
          accent="amber"
          onClick={() => {
            setStatus(counts.suspended >= counts.expired ? "suspended" : "expired");
            setPage(1);
          }}
        />
      </div>

      {/* Main Directory Card */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1d2027]">
        {/* Toolbar */}
        <div className="space-y-3 border-b border-white/[0.06] p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative flex-1 lg:max-w-md">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name, email, phone, ID, or city..."
                className="h-10 w-full rounded-xl border border-white/[0.07] bg-[#15171c] pl-10 pr-9 text-xs text-white outline-none transition placeholder:text-zinc-500 focus:border-[#ff6500]/50 focus:ring-2 focus:ring-[#ff6500]/10"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-500 transition hover:bg-white/5 hover:text-white"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Sort + View Toggle */}
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort members"
                className="h-10 rounded-xl border border-white/[0.07] bg-[#15171c] px-3 text-xs text-zinc-300 outline-none transition focus:border-[#ff6500]/50"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="name_asc">Name A–Z</option>
                <option value="name_desc">Name Z–A</option>
              </select>

              <div className="flex rounded-xl border border-white/[0.07] bg-[#15171c] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  title="Table view"
                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                    viewMode === "table"
                      ? "bg-[#ff6500] text-white"
                      : "text-zinc-500 hover:text-zinc-200"
                  }`}
                >
                  <List size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  title="Card view"
                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                    viewMode === "grid"
                      ? "bg-[#ff6500] text-white"
                      : "text-zinc-500 hover:text-zinc-200"
                  }`}
                >
                  <LayoutGrid size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
              {statusTabs.map((tab) => {
                const isActive = status === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setStatus(tab.key);
                      setPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                      isActive
                        ? "border-[#ff6500]/40 bg-[#ff6500]/15 text-[#ff8133]"
                        : "border-white/[0.06] bg-white/[0.02] text-zinc-400 hover:border-white/[0.12] hover:text-zinc-200"
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                        isActive ? "bg-[#ff6500]/20 text-white" : "bg-white/[0.05] text-zinc-500"
                      }`}
                    >
                      {counts[tab.key]}
                    </span>
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatus("all");
                  setPage(1);
                }}
                className="text-[11px] font-medium text-[#ff6500] transition hover:text-[#ff8133]"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="m-4 flex items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
            <span className="flex items-center gap-2">
              <AlertTriangle size={15} />
              {error}
            </span>
            <button
              type="button"
              onClick={() => reloadMembers(true)}
              className="font-semibold text-rose-200 underline-offset-2 hover:underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Body */}
        {loading ? (
          <LoadingState viewMode={viewMode} />
        ) : filteredMembers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.03] text-zinc-500">
              <Users size={24} />
            </div>
            <h3 className="text-sm font-semibold text-white">
              {hasActiveFilters ? "No matching members" : "No members yet"}
            </h3>
            <p className="mt-1 max-w-xs text-xs text-zinc-500">
              {hasActiveFilters
                ? "Try adjusting your search query or switching status filters."
                : "Register your first gym member to start managing subscriptions and attendance."}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatus("all");
                  setPage(1);
                }}
                className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.08]"
              >
                Reset filters
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#ff6500] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#ff8133]"
              >
                <UserPlus size={14} />
                Add First Member
              </button>
            )}
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
            {paginatedMembers.map((member) => {
              const user = member.user || {};
              const name = getMemberName(member);

              return (
                <div
                  key={member._id}
                  className="group flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#161920] p-5 transition hover:-translate-y-0.5 hover:border-[#ff6500]/30"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => navigate(`/dashboard/members/${member._id}`)}
                        className="flex min-w-0 items-center gap-3 text-left"
                      >
                        <Avatar member={member} size="lg" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white transition group-hover:text-[#ff8133]">
                            {name}
                          </p>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-500">
                            {member.memberNumber || "—"}
                          </p>
                        </div>
                      </button>
                      <StatusBadge status={member.status} />
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-zinc-400">
                      <div className="flex items-center gap-2 truncate">
                        <Mail size={13} className="shrink-0 text-zinc-600" />
                        <span className="truncate">{user.email || "—"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone size={13} className="shrink-0 text-zinc-600" />
                        <span>{user.phone || "—"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <HeartPulse size={13} className="shrink-0 text-zinc-600" />
                        <span>{formatGoal(member.fitnessProfile?.goal)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.05] pt-3.5">
                    <span className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                      <CalendarDays size={12} />
                      {formatDate(member.joinedAt)}
                    </span>

                    <div className="flex items-center gap-1">
                      <IconAction
                        title="Quick preview"
                        icon={Eye}
                        onClick={() => setSelectedMember(member)}
                      />
                      <IconAction
                        title="Full profile"
                        icon={ExternalLink}
                        onClick={() => navigate(`/dashboard/members/${member._id}`)}
                      />
                      <IconAction
                        title="Edit member"
                        icon={Pencil}
                        onClick={() => handleOpenEdit(member)}
                      />
                      <IconAction
                        title="Archive member"
                        icon={Archive}
                        danger
                        onClick={() => setArchiveTarget(member)}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px]">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.015] text-left">
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Member
                  </th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Member ID
                  </th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Contact
                  </th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Joined
                  </th>
                  <th className="px-5 py-3.5 text-right text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.04]">
                {paginatedMembers.map((member) => {
                  const user = member.user || {};
                  const name = getMemberName(member);

                  return (
                    <tr
                      key={member._id}
                      className="group transition hover:bg-white/[0.025]"
                    >
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/dashboard/members/${member._id}`)}
                          className="flex items-center gap-3 text-left"
                        >
                          <Avatar member={member} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white transition group-hover:text-[#ff8133]">
                              {name}
                            </p>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-zinc-500">
                              <span>{formatGoal(member.fitnessProfile?.goal)}</span>
                              {member.city && (
                                <>
                                  <span className="text-zinc-700">•</span>
                                  <span className="truncate">{member.city}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </button>
                      </td>

                      <td className="px-5 py-3.5">
                        {member.memberNumber ? (
                          <button
                            type="button"
                            onClick={() => handleCopyMemberNumber(member.memberNumber)}
                            title="Copy member ID"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.025] px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition hover:border-[#ff6500]/30 hover:text-white"
                          >
                            {member.memberNumber}
                            {copiedId === member.memberNumber ? (
                              <Check size={12} className="text-emerald-400" />
                            ) : (
                              <Copy size={11} className="text-zinc-500" />
                            )}
                          </button>
                        ) : (
                          <span className="text-xs text-zinc-600">—</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="space-y-1 text-xs">
                          <p className="flex items-center gap-1.5 text-zinc-300">
                            <Mail size={12} className="shrink-0 text-zinc-600" />
                            <span className="truncate max-w-[200px]">
                              {user.email || "—"}
                            </span>
                          </p>
                          <p className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                            <Phone size={11} className="shrink-0 text-zinc-600" />
                            {user.phone || "—"}
                          </p>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <StatusBadge status={member.status} />
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                          <CalendarDays size={13} className="text-zinc-600" />
                          {formatDate(member.joinedAt)}
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <IconAction
                            title="Quick preview"
                            icon={Eye}
                            onClick={() => setSelectedMember(member)}
                          />
                          <IconAction
                            title="Open profile"
                            icon={ExternalLink}
                            onClick={() => navigate(`/dashboard/members/${member._id}`)}
                          />
                          <IconAction
                            title="Edit member"
                            icon={Pencil}
                            onClick={() => handleOpenEdit(member)}
                          />
                          <IconAction
                            title="Archive member"
                            icon={Archive}
                            danger
                            onClick={() => setArchiveTarget(member)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!loading && filteredMembers.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3.5 text-xs text-zinc-500 sm:flex-row">
            <p>
              Showing{" "}
              <span className="font-semibold text-zinc-300">
                {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, filteredMembers.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-zinc-300">
                {filteredMembers.length}
              </span>{" "}
              member{filteredMembers.length === 1 ? "" : "s"}
            </p>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/[0.06] bg-[#15171c] px-2.5 text-xs text-zinc-300 transition hover:border-white/[0.14] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                  Prev
                </button>
                <span className="px-2.5 text-xs font-medium text-zinc-400">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/[0.06] bg-[#15171c] px-2.5 text-xs text-zinc-300 transition hover:border-white/[0.14] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Preview Modal */}
      {selectedMember && (
        <MemberDetailsModal
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
          onEdit={() => handleOpenEdit(selectedMember)}
          onOpenProfile={() => navigate(`/dashboard/members/${selectedMember._id}`)}
          onCopyId={() => handleCopyMemberNumber(selectedMember.memberNumber)}
        />
      )}

      {/* Create / Edit Modal */}
      {showMemberModal && (
        <MemberModal
          key={editingMember?._id || "new-member"}
          member={editingMember}
          loading={saving}
          submitError={modalError}
          onClose={() => {
            if (saving) return;
            setShowMemberModal(false);
            setEditingMember(null);
            setModalError("");
          }}
          onSubmit={editingMember ? handleUpdateMember : handleCreateMember}
        />
      )}

      {/* Archive Confirmation Modal */}
      {archiveTarget && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => !archiving && setArchiveTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-white/[0.08] bg-[#1d2027] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
              <Archive size={20} />
            </div>
            <h3 className="text-base font-bold text-white">Archive member?</h3>
            <p className="mt-2 text-xs leading-5 text-zinc-400">
              <span className="font-semibold text-zinc-200">
                {getMemberName(archiveTarget)}
              </span>{" "}
              will be hidden from the active directory. Their records remain in the
              database.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setArchiveTarget(null)}
                disabled={archiving}
                className="h-9 rounded-xl border border-white/[0.08] px-4 text-xs font-medium text-zinc-300 transition hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmArchive}
                disabled={archiving}
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-rose-500 px-4 text-xs font-bold text-white transition hover:bg-rose-400 disabled:opacity-60"
              >
                {archiving && <Loader2 size={14} className="animate-spin" />}
                Archive
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Creation Success Modal */}
      {successData && (
        <MemberSuccessModal
          member={successData.member}
          temporaryPassword={successData.temporaryPassword}
          onClose={() => setSuccessData(null)}
          onViewProfile={
            successData.member?._id || successData.member?.id
              ? () => {
                  const id = successData.member._id || successData.member.id;
                  setSuccessData(null);
                  navigate(`/dashboard/members/${id}`);
                }
              : undefined
          }
        />
      )}
    </div>
  );
};

const ACCENT_STYLES = {
  orange: {
    ring: "border-[#ff6500]/40 bg-[#ff6500]/[0.06]",
    icon: "bg-[#ff6500]/10 text-[#ff6500]",
  },
  emerald: {
    ring: "border-emerald-500/40 bg-emerald-500/[0.06]",
    icon: "bg-emerald-500/10 text-emerald-400",
  },
  zinc: {
    ring: "border-zinc-500/40 bg-zinc-500/[0.06]",
    icon: "bg-white/[0.06] text-zinc-300",
  },
  amber: {
    ring: "border-amber-500/40 bg-amber-500/[0.06]",
    icon: "bg-amber-500/10 text-amber-400",
  },
};

const StatCard = ({
  label,
  value,
  hint,
  icon: Icon,
  active,
  accent = "orange",
  onClick,
}) => {
  const styles = ACCENT_STYLES[accent] || ACCENT_STYLES.orange;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 ${
        active
          ? styles.ring
          : "border-white/[0.06] bg-[#1d2027] hover:border-white/[0.12]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-zinc-400">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-white">
            {value}
          </p>
        </div>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}
        >
          <Icon size={17} />
        </div>
      </div>
      {hint && <p className="mt-2 truncate text-[11px] text-zinc-500">{hint}</p>}
    </button>
  );
};

const IconAction = ({ icon: Icon, title, onClick, danger = false }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onClick={onClick}
    className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
      danger
        ? "text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400"
        : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
    }`}
  >
    <Icon size={15} />
  </button>
);

const MemberDetailsModal = ({
  member,
  onClose,
  onEdit,
  onOpenProfile,
  onCopyId,
}) => {
  const user = member?.user || {};
  const bmi = getBmi(
    member.fitnessProfile?.height,
    member.fitnessProfile?.weight
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#1d2027] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] p-5">
          <div className="flex items-center gap-3.5">
            <Avatar member={member} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-white">
                  {getMemberName(member)}
                </h3>
                <StatusBadge status={member.status} />
              </div>
              <button
                type="button"
                onClick={onCopyId}
                className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition hover:text-[#ff8133]"
              >
                {member.memberNumber || "No ID"}
                {member.memberNumber && <Copy size={11} />}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Contact & Details */}
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <DetailItem icon={Mail} label="Email" value={user.email} />
          <DetailItem icon={Phone} label="Phone" value={user.phone} />
          <DetailItem
            icon={MapPin}
            label="Location"
            value={[member.city, member.address].filter(Boolean).join(", ")}
          />
          <DetailItem
            icon={CalendarDays}
            label="Joined"
            value={formatDate(member.joinedAt)}
          />
        </div>

        {/* Fitness Profile */}
        <div className="border-t border-white/[0.06] p-5">
          <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
            Fitness Profile
          </h4>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <InfoBox
              label="Goal"
              value={formatGoal(member.fitnessProfile?.goal)}
            />
            <InfoBox
              label="Height"
              value={
                member.fitnessProfile?.height
                  ? `${member.fitnessProfile.height} cm`
                  : "—"
              }
            />
            <InfoBox
              label="Weight"
              value={
                member.fitnessProfile?.weight
                  ? `${member.fitnessProfile.weight} kg`
                  : "—"
              }
            />
            <InfoBox label="BMI" value={bmi || "—"} />
          </div>
        </div>

        {/* Emergency Contact */}
        {(member.emergencyContact?.name || member.emergencyContact?.phone) && (
          <div className="border-t border-white/[0.06] p-5">
            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Emergency Contact
            </h4>
            <div className="rounded-xl border border-white/[0.05] bg-[#15171c] p-4 text-xs">
              <p className="font-semibold text-white">
                {member.emergencyContact.name || "—"}
                {member.emergencyContact.relationship && (
                  <span className="ml-2 font-normal text-zinc-500">
                    ({member.emergencyContact.relationship})
                  </span>
                )}
              </p>
              <p className="mt-1 text-zinc-400">
                {member.emergencyContact.phone || "No phone listed"}
              </p>
            </div>
          </div>
        )}

        {/* Notes */}
        {member.notes && (
          <div className="border-t border-white/[0.06] p-5">
            <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Notes
            </h4>
            <p className="rounded-xl border border-white/[0.05] bg-[#15171c] p-3.5 text-xs leading-5 text-zinc-300">
              {member.notes}
            </p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-white/[0.06] px-5 py-4">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 text-xs font-semibold text-zinc-200 transition hover:bg-white/[0.07]"
          >
            <Pencil size={13} />
            Edit Member
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-[#ff6500] px-4 text-xs font-bold text-white transition hover:bg-[#ff8133]"
          >
            <ExternalLink size={13} />
            Open Full Profile
          </button>
        </div>
      </div>
    </div>
  );
};

const DetailItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 rounded-xl border border-white/[0.05] bg-[#15171c] p-3.5">
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-zinc-400">
      <Icon size={15} />
    </div>
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <p className="mt-0.5 truncate text-xs text-zinc-200">{value || "—"}</p>
    </div>
  </div>
);

const InfoBox = ({ label, value }) => (
  <div className="rounded-xl border border-white/[0.05] bg-[#15171c] p-3.5">
    <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
      {label}
    </p>
    <p className="mt-1 truncate text-xs font-semibold text-white">{value}</p>
  </div>
);

export default Members;
