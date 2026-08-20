import {
  MoreHorizontal,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";

const members = [
  {
    id: "DYN-000001",
    name: "Hana Mohammed",
    date: "Aug 15, 2026",
    checkIn: "08:30 AM",
    checkOut: "10:10 AM",
    status: "Completed",
  },
  {
    id: "DYN-000002",
    name: "Abdi Hassan",
    date: "Aug 15, 2026",
    checkIn: "09:15 AM",
    checkOut: "11:00 AM",
    status: "Completed",
  },
  {
    id: "DYN-000003",
    name: "Sara Ahmed",
    date: "Aug 15, 2026",
    checkIn: "10:20 AM",
    checkOut: "-",
    status: "Inside",
  },
];

const RecentActivity = () => {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#22252d]">
      
      <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Recent Attendance
          </h2>

          <p className="mt-1 text-[11px] text-zinc-500">
            Latest member activity
          </p>
        </div>

        <button className="text-xs font-medium text-[#ff6500] hover:text-orange-400">
          View All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px]">
          <thead>
            <tr className="border-b border-white/[0.05] bg-[#1f2229] text-left">
              <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                Member ID
              </th>

              <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                Name
              </th>

              <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                Date
              </th>

              <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                Check-in
              </th>

              <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                Check-out
              </th>

              <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                Status
              </th>

              <th className="px-5 py-3" />
            </tr>
          </thead>

          <tbody>
            {members.map((member) => (
              <tr
                key={member.id}
                className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]"
              >
                <td className="px-5 py-4 text-[11px] font-medium text-zinc-400">
                  {member.id}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2d3038] text-[10px] font-bold text-zinc-300">
                      {member.name
                        .split(" ")
                        .map(
                          (x) => x[0]
                        )
                        .join("")}
                    </div>

                    <span className="text-xs font-medium text-zinc-200">
                      {member.name}
                    </span>
                  </div>
                </td>

                <td className="px-5 py-4 text-[11px] text-zinc-500">
                  {member.date}
                </td>

                <td className="px-5 py-4">
                  <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                    <ArrowDownLeft size={12} />
                    {member.checkIn}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span className="flex items-center gap-1 text-[11px] text-red-400">
                    <ArrowUpRight size={12} />
                    {member.checkOut}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`
                    rounded-full px-2.5 py-1 text-[9px] font-semibold
                    ${
                      member.status ===
                      "Inside"
                        ? "bg-orange-500/10 text-orange-400"
                        : "bg-emerald-500/10 text-emerald-400"
                    }
                    `}
                  >
                    {member.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <button className="text-zinc-600 hover:text-white">
                    <MoreHorizontal size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentActivity;