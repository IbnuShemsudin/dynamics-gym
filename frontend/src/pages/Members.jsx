import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Plus,
  RefreshCw,
  Users,
  UserCheck,
  UserX,
  MoreHorizontal,
  Eye,
  Pencil,
  Archive,
  X,
  CalendarDays,
  Phone,
  Mail,
  MapPin,
  CreditCard,
} from "lucide-react";
import MemberModal from "../components/members/MemberModal";
import MemberSuccessModal from "../components/members/MemberSuccessModal";

import {
  getMembers,
  archiveMember,
  createMember,
  updateMember,
} from "../api/memberApi";


const statusStyles = {
  active:
    "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",

  inactive:
    "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",

  suspended:
    "bg-red-500/10 text-red-400 border-red-500/20",

  expired:
    "bg-orange-500/10 text-orange-400 border-orange-500/20",
};


const Members = () => {

  const [members, setMembers] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState("all");

  const [selectedMember, setSelectedMember] =
    useState(null);

  const [menuId, setMenuId] =
    useState(null);

    const [showMemberModal, setShowMemberModal] =
  useState(false);

const [editingMember, setEditingMember] =
  useState(null);

const [saving, setSaving] =
  useState(false);

  const [successData, setSuccessData] =
  useState(null);

  const navigate = useNavigate();

  // ---------------------------------
  // Load members
  // ---------------------------------

  const loadMembers = async (
    isRefresh = false
  ) => {

    try {

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const result =
        await getMembers();

      console.log(
        "MEMBERS RESPONSE:",
        result
      );

      /*
       * Supports common API response formats:
       *
       * {
       *   data: [...]
       * }
       *
       * {
       *   data: {
       *     members: [...]
       *   }
       * }
       */

      const data =
        result?.data;

      let list = [];

      if (Array.isArray(data)) {
        list = data;
      } else if (
        Array.isArray(data?.members)
      ) {
        list = data.members;
      } else if (
        Array.isArray(result?.members)
      ) {
        list = result.members;
      }

      setMembers(list);

    } catch (err) {

      console.error(
        "MEMBERS ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load members."
      );

    } finally {

      setLoading(false);
      setRefreshing(false);

    }
  };


  useEffect(() => {
    loadMembers();
  }, []);


  // ---------------------------------
  // Filter
  // ---------------------------------

  const filteredMembers =
    useMemo(() => {

      const query =
        search
          .toLowerCase()
          .trim();

      return members.filter(
        (member) => {

          const user =
            member?.user || {};

          const fullName =
            `${user.firstName || ""} ${
              user.lastName || ""
            }`.toLowerCase();

          const email =
            (
              user.email ||
              ""
            ).toLowerCase();

          const phone =
            (
              user.phone ||
              member.phone ||
              ""
            ).toLowerCase();

          const memberNumber =
            (
              member.memberNumber ||
              ""
            ).toLowerCase();

          const matchesSearch =
            !query ||
            fullName.includes(query) ||
            email.includes(query) ||
            phone.includes(query) ||
            memberNumber.includes(query);

          const matchesStatus =
            status === "all" ||
            member.status === status;

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );

    }, [members, search, status]);


  // ---------------------------------
  // Archive
  // ---------------------------------

  const handleArchive = async (
    member
  ) => {

    const confirmed =
      window.confirm(
        `Archive ${member?.user?.firstName || ""} ${
          member?.user?.lastName || ""
        }?`
      );

    if (!confirmed) return;

    try {

      await archiveMember(
        member._id
      );

      setMenuId(null);

      await loadMembers(true);

    } catch (err) {

      alert(
        err?.response?.data?.message ||
        "Failed to archive member."
      );

    }
  };

const handleCreateMember = async (data) => {
  try {
    setSaving(true);

    const response = await createMember(data);

    console.log(
      "CREATE MEMBER RESPONSE:",
      response
    );

    await loadMembers(true);

    setShowMemberModal(false);

    setEditingMember(null);

    const createdMember =
      response?.data?.member;

    const temporaryPassword =
      response?.data?.temporaryPassword;

    setSuccessData({
      member: createdMember,
      temporaryPassword,
    });

  } catch (err) {
    console.error(
      "CREATE MEMBER ERROR:",
      err
    );

    alert(
      err?.response?.data?.message ||
      "Unable to create member."
    );
  } finally {
    setSaving(false);
  }
};

const handleUpdateMember = async (data) => {
  try {
    setSaving(true);

    await updateMember(
      editingMember._id,
      data
    );

    setShowMemberModal(false);
    setEditingMember(null);

    await loadMembers(true);

  } catch (err) {
    alert(
      err?.response?.data?.message ||
      "Failed to update member."
    );
  } finally {
    setSaving(false);
  }
};
  // ---------------------------------
  // Stats
  // ---------------------------------

  const total =
    members.length;

  const active =
    members.filter(
      (m) => m.status === "active"
    ).length;

  const inactive =
    members.filter(
      (m) => m.status === "inactive"
    ).length;

  const suspended =
    members.filter(
      (m) => m.status === "suspended"
    ).length;


  // ---------------------------------
  // Render
  // ---------------------------------

  return (

    <div className="p-4 sm:p-6 lg:p-8">

      {/* Header */}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

        <div>

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff6500]/10 text-[#ff6500]">
              <Users size={22} />
            </div>

            <div>

              <h2 className="text-xl font-bold">
                Members
              </h2>

              <p className="text-xs text-zinc-500">
                Manage your gym members
              </p>

            </div>

          </div>

        </div>


        <div className="flex gap-2">

          <button
            onClick={() =>
              loadMembers(true)
            }
            disabled={refreshing}
            className="
              flex
              h-10
              items-center
              gap-2
              rounded-lg
              border
              border-white/[0.07]
              bg-[#1d2027]
              px-3
              text-xs
              font-medium
              text-zinc-300
              transition
              hover:bg-white/[0.05]
              disabled:opacity-50
            "
          >

            <RefreshCw
              size={15}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh

          </button>


          <button
              onClick={() => {
                setEditingMember(null);
                setShowMemberModal(true);
              }}
              className="
                flex
                h-10
                items-center
                gap-2
                rounded-lg
                bg-[#ff6500]
                px-4
                text-xs
                font-bold
                text-white
                shadow-lg
                shadow-orange-500/10
                transition
                hover:bg-[#ff7419]
              "
            >
              <Plus size={16} />
              Add Member
            </button>

        </div>

      </div>


      {/* Stats */}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">

        <StatCard
          label="Total Members"
          value={total}
          icon={Users}
        />

        <StatCard
          label="Active"
          value={active}
          icon={UserCheck}
          iconClass="text-emerald-400"
        />

        <StatCard
          label="Inactive"
          value={inactive}
          icon={UserX}
          iconClass="text-zinc-400"
        />

        <StatCard
          label="Suspended"
          value={suspended}
          icon={UserX}
          iconClass="text-red-400"
        />

      </div>


      {/* Main Card */}

      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1d2027]">


        {/* Filters */}

        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-4 lg:flex-row lg:items-center lg:justify-between">

          <div className="relative flex-1 lg:max-w-md">

            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"
            />

            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search members..."
              className="
                h-10
                w-full
                rounded-lg
                border
                border-white/[0.06]
                bg-[#15171c]
                pl-10
                pr-4
                text-xs
                text-white
                outline-none
                placeholder:text-zinc-600
                focus:border-[#ff6500]/50
              "
            />

          </div>


          <div className="flex gap-2">

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
              className="
                h-10
                rounded-lg
                border
                border-white/[0.06]
                bg-[#15171c]
                px-3
                text-xs
                text-zinc-300
                outline-none
                focus:border-[#ff6500]/50
              "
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

              <option value="expired">
                Expired
              </option>

            </select>

          </div>

        </div>


        {/* Error */}

        {error && (

          <div className="m-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>

        )}


        {/* Loading */}

        {loading ? (

          <LoadingState />

        ) : filteredMembers.length === 0 ? (

          <EmptyState />

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px]">

              <thead>

                <tr className="border-b border-white/[0.06] text-left">

                  <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    Member
                  </th>

                  <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    Member ID
                  </th>

                  <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    Contact
                  </th>

                  <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    Status
                  </th>

                  <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    Joined
                  </th>

                  <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                    Actions
                  </th>

                </tr>

              </thead>


              <tbody>

                {filteredMembers.map(
                  (member) => {

                    const user =
                      member?.user || {};

                    const name =
                      `${user.firstName || "Unknown"} ${
                        user.lastName || ""
                      }`;

                    const initials =
                      `${user.firstName?.[0] || "M"}${
                        user.lastName?.[0] || ""
                      }`;

                    return (

                      <tr
                        key={member._id}
                        className="border-b border-white/[0.04] transition hover:bg-white/[0.025]"
                      >

                        {/* Member */}

                       {/* Member */}

<td className="px-5 py-4">

  <div className="flex items-center gap-3">

    {/* Avatar */}

    <button
      onClick={() =>
        navigate(
          `/dashboard/members/${member._id}`
        )
      }
      className="shrink-0"
    >
      {member.profileImage ||
      user.profileImage ? (

        <img
          src={
            member.profileImage ||
            user.profileImage
          }
          alt={name}
          className="
            h-10
            w-10
            rounded-full
            object-cover
            ring-2
            ring-transparent
            transition
            hover:ring-[#ff6500]/40
          "
        />

      ) : (

        <div
          className="
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-full
            bg-[#ff6500]/10
            text-xs
            font-bold
            text-[#ff6500]
            transition
            hover:bg-[#ff6500]/20
          "
        >
          {initials}
        </div>

      )}
    </button>

    {/* Member Name */}

    <div className="min-w-0">

      <button
        onClick={() =>
          navigate(
            `/dashboard/members/${member._id}`
          )
        }
        className="
          block
          truncate
          text-left
          text-sm
          font-semibold
          text-white
          transition
          hover:text-[#ff6500]
        "
      >
        {name}
      </button>

      <p className="mt-0.5 text-[11px] text-zinc-600">
        {member.fitnessProfile?.goal
          ?.replaceAll("_", " ") ||
          "General fitness"}
      </p>

    </div>

  </div>

</td>


                        {/* Number */}

                        <td className="px-5 py-4">

                          <span className="font-mono text-xs text-zinc-400">
                            {member.memberNumber ||
                              "—"}
                          </span>

                        </td>


                        {/* Contact */}

                        <td className="px-5 py-4">

                          <div className="space-y-1">

                            <p className="text-xs text-zinc-400">
                              {user.email || "—"}
                            </p>

                            <p className="text-[11px] text-zinc-600">
                              {user.phone || "—"}
                            </p>

                          </div>

                        </td>


                        {/* Status */}

                        <td className="px-5 py-4">

                          <span
                            className={`
                              inline-flex
                              rounded-full
                              border
                              px-2.5
                              py-1
                              text-[10px]
                              font-semibold
                              capitalize
                              ${
                                statusStyles[
                                  member.status
                                ] ||
                                statusStyles.inactive
                              }
                            `}
                          >
                            {member.status ||
                              "unknown"}
                          </span>

                        </td>


                        {/* Joined */}

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-2 text-xs text-zinc-500">

                            <CalendarDays
                              size={14}
                            />

                            {formatDate(
                              member.joinedAt
                            )}

                          </div>

                        </td>


                        {/* Actions */}

                        <td className="relative px-5 py-4 text-right">

                          <button
                            onClick={() =>
                              setMenuId(
                                menuId ===
                                  member._id
                                  ? null
                                  : member._id
                              )
                            }
                            className="rounded-lg p-2 text-zinc-500 transition hover:bg-white/5 hover:text-white"
                          >

                            <MoreHorizontal
                              size={18}
                            />

                          </button>


                          {menuId ===
                            member._id && (

                            <div className="absolute right-5 top-12 z-20 w-44 overflow-hidden rounded-xl border border-white/[0.08] bg-[#242730] p-1 shadow-2xl">

                              <ActionButton
                                icon={Eye}
                                label="View Details"
                                onClick={() => {
                                  setSelectedMember(
                                    member
                                  );
                                  setMenuId(
                                    null
                                  );
                                }}
                              />

                              <ActionButton
                                    icon={Pencil}
                                    label="Edit Member"
                                    onClick={() => {
                                      setEditingMember(member);
                                      setShowMemberModal(true);
                                      setMenuId(null);
                                    }}
                                  />

                              <ActionButton
                                icon={Archive}
                                label="Archive"
                                danger
                                onClick={() =>
                                  handleArchive(
                                    member
                                  )
                                }
                              />

                            </div>

                          )}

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


      {/* Details Modal */}

      {selectedMember && (

        <MemberDetails
          member={selectedMember}
          onClose={() =>
            setSelectedMember(null)
          }
        />

      )}

{showMemberModal && (
  <MemberModal
    member={editingMember}
    loading={saving}
    onClose={() => {
      if (saving) return;

      setShowMemberModal(false);
      setEditingMember(null);
    }}
    onSubmit={
      editingMember
        ? handleUpdateMember
        : handleCreateMember
    }
  />
)}

{successData && (
  <MemberSuccessModal
    member={successData.member}
    temporaryPassword={
      successData.temporaryPassword
    }
    onClose={() => {
      setSuccessData(null);
    }}
  />
)}

    </div>
  );
};


// =====================================
// Stat Card
// =====================================

const StatCard = ({
  label,
  value,
  icon: Icon,
  iconClass = "text-[#ff6500]",
}) => (

  <div className="rounded-xl border border-white/[0.06] bg-[#1d2027] p-4">

    <div className="flex items-center justify-between">

      <div>

        <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
          {label}
        </p>

        <p className="mt-2 text-2xl font-black">
          {value}
        </p>

      </div>

      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.03]">
        <Icon
          size={19}
          className={iconClass}
        />
      </div>

    </div>

  </div>
);


// =====================================
// Action Button
// =====================================

const ActionButton = ({
  icon: Icon,
  label,
  onClick,
  danger = false,
}) => (

  <button
    onClick={onClick}
    className={`
      flex
      w-full
      items-center
      gap-3
      rounded-lg
      px-3
      py-2.5
      text-left
      text-xs
      transition
      ${
        danger
          ? "text-red-400 hover:bg-red-500/10"
          : "text-zinc-300 hover:bg-white/5 hover:text-white"
      }
    `}
  >

    <Icon size={15} />

    {label}

  </button>
);


// =====================================
// Details
// =====================================

const MemberDetails = ({
  member,
  onClose,
}) => {

  const user =
    member?.user || {};

  const name =
    `${user.firstName || ""} ${
      user.lastName || ""
    }`;

  return (

    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#1d2027] shadow-2xl">

        {/* Header */}

        <div className="flex items-center justify-between border-b border-white/[0.06] p-5">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ff6500]/10 font-bold text-[#ff6500]">
              {user.firstName?.[0]}
              {user.lastName?.[0]}
            </div>

            <div>

              <h3 className="font-bold">
                {name}
              </h3>

              <p className="text-xs text-zinc-500">
                {member.memberNumber}
              </p>

            </div>

          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>

        </div>


        {/* Body */}

        <div className="grid gap-6 p-5 sm:grid-cols-2">

          <Detail
            icon={Mail}
            label="Email"
            value={user.email}
          />

          <Detail
            icon={Phone}
            label="Phone"
            value={user.phone}
          />

          <Detail
            icon={MapPin}
            label="Location"
            value={`${member.city || ""}${
              member.address
                ? `, ${member.address}`
                : ""
            }`}
          />

          <Detail
            icon={CalendarDays}
            label="Joined"
            value={formatDate(
              member.joinedAt
            )}
          />

          <Detail
            icon={CreditCard}
            label="Status"
            value={member.status}
          />

          <Detail
            icon={Users}
            label="Fitness Goal"
            value={
              member.fitnessProfile?.goal
                ?.replaceAll(
                  "_",
                  " "
                ) ||
              "Not specified"
            }
          />

        </div>


        {/* Fitness */}

        <div className="border-t border-white/[0.06] p-5">

          <h4 className="mb-4 text-sm font-bold">
            Fitness Profile
          </h4>

          <div className="grid grid-cols-2 gap-3">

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

          </div>

        </div>

      </div>

    </div>
  );
};


const Detail = ({
  icon: Icon,
  label,
  value,
}) => (

  <div className="flex gap-3">

    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.03] text-zinc-500">
      <Icon size={16} />
    </div>

    <div className="min-w-0">

      <p className="text-[10px] uppercase tracking-wider text-zinc-600">
        {label}
      </p>

      <p className="mt-1 truncate text-xs text-zinc-300">
        {value || "—"}
      </p>

    </div>

  </div>
);


const InfoBox = ({
  label,
  value,
}) => (

  <div className="rounded-xl border border-white/[0.05] bg-[#15171c] p-4">

    <p className="text-[10px] uppercase tracking-wider text-zinc-600">
      {label}
    </p>

    <p className="mt-1 text-sm font-semibold">
      {value}
    </p>

  </div>
);


// =====================================
// Loading
// =====================================

const LoadingState = () => (

  <div className="space-y-3 p-5">

    {[1, 2, 3, 4, 5].map(
      (item) => (

        <div
          key={item}
          className="h-16 animate-pulse rounded-lg bg-white/[0.03]"
        />

      )
    )}

  </div>
);


// =====================================
// Empty
// =====================================

const EmptyState = () => (

  <div className="flex flex-col items-center justify-center px-5 py-20">

    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.03] text-zinc-600">
      <Users size={25} />
    </div>

    <h3 className="text-sm font-semibold">
      No members found
    </h3>

    <p className="mt-1 text-xs text-zinc-600">
      Try changing your search or filters.
    </p>

  </div>
);


// =====================================
// Date
// =====================================

const formatDate = (
  date
) => {

  if (!date) return "—";

  return new Date(
    date
  ).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );
};


export default Members;