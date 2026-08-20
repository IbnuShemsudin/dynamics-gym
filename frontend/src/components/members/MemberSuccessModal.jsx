import {
  CheckCircle2,
  Copy,
  KeyRound,
  UserRound,
  X,
  Hash,
  Mail,
} from "lucide-react";

import { useState } from "react";

const MemberSuccessModal = ({
  member,
  temporaryPassword,
  onClose,
}) => {
  const [copied, setCopied] = useState("");

  const copyText = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);

      setCopied(type);

      setTimeout(() => {
        setCopied("");
      }, 1500);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  if (!member) return null;

  const fullName =
    `${member.firstName || ""} ${member.lastName || ""}`.trim();

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">

      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1d2027] shadow-2xl">

        {/* Success Header */}

        <div className="relative overflow-hidden border-b border-white/[0.06] px-6 py-7 text-center">

          <div className="absolute inset-0 bg-[#ff6500]/[0.04]" />

          <div className="relative mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10">

            <CheckCircle2
              size={34}
              className="text-emerald-400"
              strokeWidth={2}
            />

          </div>

          <h2 className="text-xl font-bold text-white">
            Member Created Successfully
          </h2>

          <p className="mt-2 text-xs text-zinc-500">
            The new member account has been created.
          </p>

        </div>

        {/* Content */}

        <div className="space-y-4 p-6">

          {/* Member */}

          <div className="rounded-xl border border-white/[0.06] bg-[#15171c] p-4">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ff6500]/10 text-[#ff6500]">
                <UserRound size={19} />
              </div>

              <div className="min-w-0">

                <p className="truncate text-sm font-bold text-white">
                  {fullName || "New Member"}
                </p>

                {member.email && (
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-500">
                    <Mail size={12} />
                    {member.email}
                  </div>
                )}

              </div>

            </div>

          </div>

          {/* Member Number */}

          <CredentialRow
            icon={<Hash size={16} />}
            label="Member Number"
            value={member.memberNumber}
            copied={copied === "memberNumber"}
            onCopy={() =>
              copyText(
                member.memberNumber,
                "memberNumber"
              )
            }
          />

          {/* Password */}

          {temporaryPassword && (
            <CredentialRow
              icon={<KeyRound size={16} />}
              label="Temporary Password"
              value={temporaryPassword}
              copied={copied === "password"}
              onCopy={() =>
                copyText(
                  temporaryPassword,
                  "password"
                )
              }
              sensitive
            />
          )}

          {/* Warning */}

          {temporaryPassword && (
            <div className="rounded-xl border border-amber-500/10 bg-amber-500/[0.05] p-3">

              <p className="text-[11px] leading-5 text-amber-400/80">
                Give the temporary password to the
                member securely. They should change
                it after their first login.
              </p>

            </div>
          )}

          {/* Close */}

          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#ff6500] text-xs font-bold text-white transition hover:bg-[#ff7419]"
          >
            <CheckCircle2 size={16} />
            Done
          </button>

        </div>

        {/* Close button */}

        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-lg p-2 text-zinc-500 transition hover:bg-white/5 hover:text-white"
        >
          <X size={18} />
        </button>

      </div>

    </div>
  );
};

const CredentialRow = ({
  icon,
  label,
  value,
  copied,
  onCopy,
  sensitive = false,
}) => (
  <div className="rounded-xl border border-white/[0.06] bg-[#15171c] p-4">

    <div className="mb-2 flex items-center justify-between">

      <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-500">
        {icon}
        {label}
      </div>

      <button
        type="button"
        onClick={onCopy}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-semibold text-zinc-500 transition hover:bg-white/5 hover:text-white"
      >
        <Copy size={12} />

        {copied ? "Copied!" : "Copy"}
      </button>

    </div>

    <div
      className={`rounded-lg border border-white/[0.05] bg-[#1d2027] px-3 py-2.5 font-mono text-xs ${
        sensitive
          ? "text-amber-400"
          : "text-white"
      }`}
    >
      {value || "—"}
    </div>

  </div>
);

export default MemberSuccessModal;