import {
  ArrowDownRight,
  ArrowUpRight,
} from "lucide-react";

const StatCard = ({
  title,
  value,
  change,
  description,
  icon: Icon,
  positive = true,
}) => {
  return (
    <div className="group rounded-xl border border-white/[0.06] bg-[#22252d] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.1] hover:bg-[#252832]">
      
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2c3039]">
            <Icon
              size={18}
              className="text-[#ff6500]"
            />
          </div>

          <span className="text-xs font-medium text-zinc-400">
            {title}
          </span>
        </div>

        <button className="text-zinc-600 transition hover:text-zinc-300">
          •••
        </button>
      </div>

      <div className="mt-5">
        <h3 className="text-2xl font-bold tracking-tight text-white">
          {value}
        </h3>

        {(change || description) && (
          <div className="mt-2 flex items-center gap-2">
            {change && (
              <span
                className={`
                  flex items-center gap-0.5 text-[10px] font-bold
                  ${
                    positive
                      ? "text-emerald-400"
                      : "text-red-400"
                  }
                `}
              >
                {positive ? (
                  <ArrowUpRight size={12} />
                ) : (
                  <ArrowDownRight size={12} />
                )}

                {change}
              </span>
            )}

            {description && (
              <span className="text-[10px] text-zinc-600">
                {description}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;