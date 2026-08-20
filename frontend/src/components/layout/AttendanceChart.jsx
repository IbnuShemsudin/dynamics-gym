const AttendanceChart = () => {
  const points1 =
    "0,125 45,105 90,118 135,80 180,95 225,65 270,90 315,50 360,72 405,45 450,80 495,55";

  const points2 =
    "0,145 45,130 90,140 135,115 180,125 225,105 270,120 315,92 360,105 405,80 450,112 495,95";

  const points3 =
    "0,155 45,148 90,158 135,130 180,142 225,125 270,138 315,110 360,120 405,98 450,125 495,108";

  return (
    <div className="rounded-xl border border-white/[0.06] bg-[#22252d] p-5">
      
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Attendance Overview
          </h2>

          <p className="mt-1 text-[11px] text-zinc-500">
            Gym attendance performance
          </p>
        </div>

        <div className="flex items-center gap-4 text-[10px]">
          <span className="flex items-center gap-1.5 text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-[#ff6500]" />
            Check-ins
          </span>

          <span className="flex items-center gap-1.5 text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Members
          </span>

          <span className="flex items-center gap-1.5 text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Trainers
          </span>
        </div>
      </div>

      <div className="mt-6 overflow-hidden">
        <svg
          viewBox="0 0 520 180"
          className="h-[230px] w-full"
          preserveAspectRatio="none"
        >
          {[25, 55, 85, 115, 145].map(
            (y) => (
              <line
                key={y}
                x1="0"
                x2="520"
                y1={y}
                y2={y}
                stroke="white"
                strokeOpacity="0.06"
                strokeDasharray="3 5"
              />
            )
          )}

          <polyline
            points={points1}
            fill="none"
            stroke="#ff6500"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <polyline
            points={points2}
            fill="none"
            stroke="#22c55e"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <polyline
            points={points3}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="flex justify-between px-1 text-[9px] text-zinc-600">
          <span>Jan</span>
          <span>Feb</span>
          <span>Mar</span>
          <span>Apr</span>
          <span>May</span>
          <span>Jun</span>
          <span>Jul</span>
          <span>Aug</span>
          <span>Sep</span>
          <span>Oct</span>
          <span>Nov</span>
          <span>Dec</span>
        </div>
      </div>
    </div>
  );
};

export default AttendanceChart;