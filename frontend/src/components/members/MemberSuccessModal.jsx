import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Hash,
  KeyRound,
  Mail,
  UserRound,
  X,
} from "lucide-react";

const MemberSuccessModal = ({
  member,
  temporaryPassword,
  onClose,
  onViewProfile,
}) => {
  const [copied, setCopied] = useState("");

  const copyText = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(""), 1600);
    } catch {
      // Ignore clipboard failure in restricted contexts
    }
  };

  if (!member) return null;

  const fullName = `${member.firstName || ""} ${member.lastName || ""}`.trim();

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1d2027] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button positioned relative to card */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 rounded-lg p-2 text-zinc-500 transition hover:bg-white/5 hover:text-white"
        >
          <X size={18} />
        </button>

        {/* Success Header */}
        <div className="relative overflow-hidden border-b border-white/[0.06] px-6 py-7 text-center">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-emerald-500/[0.08] to-transparent" />

          <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25">
            <CheckCircle2 size={28} strokeWidth={2} />
          </div>

          <h2 className="relative text-lg font-bold text-white">
            Member Created
          </h2>
          <p className="relative mt-1 text-xs text-zinc-400">
            Save and share these login credentials securely.
          </p>
        </div>

        {/* Content */}
        <div className="space-y-3.5 p-6">
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#15171c] p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ff6500]/15 text-[#ff8133]">
              <UserRound size={18} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">
                {fullName || "New Member"}
              </p>
              {member.email && (
                <div className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-zinc-500">
                  <Mail size={11} className="shrink-0" />
                  <span className="truncate">{member.email}</span>
                </div>
              )}
            </div>
          </div>

          <CredentialRow
            icon={Hash}
            label="Member Number"
            value={member.memberNumber}
            copied={copied === "memberNumber"}
            onCopy={() => copyText(member.memberNumber, "memberNumber")}
          />

          {temporaryPassword && (
            <CredentialRow
              icon={KeyRound}
              label="Temporary Password"
              value={temporaryPassword}
              copied={copied === "password"}
              onCopy={() => copyText(temporaryPassword, "password")}
              sensitive
            />
          )}

          {temporaryPassword && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3">
              <p className="text-[11px] leading-5 text-amber-300/90">
                Remind the member to change this temporary password after their
                first sign-in.
              </p>
            </div>
          )}

          <div className="flex gap-2.5 pt-2">
            {onViewProfile && (
              <button
                type="button"
                onClick={onViewProfile}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] text-xs font-semibold text-zinc-200 transition hover:bg-white/[0.07]"
              >
                <ExternalLink size={14} />
                View Profile
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#ff6500] text-xs font-bold text-white transition hover:bg-[#ff8133]"
            >
              <CheckCircle2 size={15} />
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CredentialRow = ({
  icon: Icon,
  label,
  value,
  copied,
  onCopy,
  sensitive = false,
}) => (
  <div className="rounded-xl border border-white/[0.06] bg-[#15171c] p-3.5">
    <div className="mb-2 flex items-center justify-between">
      <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-400">
        <Icon size={13} className="text-zinc-500" />
        {label}
      </div>
      <button
        type="button"
        onClick={onCopy}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-zinc-400 transition hover:bg-white/5 hover:text-white"
      >
        {copied ? (
          <>
            <Check size={12} className="text-emerald-400" />
            <span className="text-emerald-400">Copied</span>
          </>
        ) : (
          <>
            <Copy size={12} />
            Copy
          </>
        )}
      </button>
    </div>

    <div
      className={`rounded-lg border border-white/[0.05] bg-[#1d2027] px-3 py-2 font-mono text-xs ${
        sensitive ? "text-amber-400" : "text-white"
      }`}
    >
      {value || "—"}
    </div>
  </div>
);

export default MemberSuccessModal;
