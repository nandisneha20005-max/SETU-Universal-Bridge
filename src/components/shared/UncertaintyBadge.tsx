"use client";

import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import type { ConfidenceLevel } from "@/types/bridge";

interface UncertaintyBadgeProps {
  level: ConfidenceLevel;
  showDescription?: boolean;
}

const STYLE_MAP: Record<
  ConfidenceLevel,
  {
    wrapper: string;
    Icon: typeof CheckCircle2;
  }
> = {
  clear: {
    wrapper:
      "border-emerald-300/80 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-800 shadow-sm",
    Icon: CheckCircle2,
  },
  needs_verification: {
    wrapper:
      "border-amber-300/90 bg-gradient-to-r from-amber-50 to-orange-50 text-amber-900 shadow-sm",
    Icon: AlertTriangle,
  },
  uncertain: {
    wrapper:
      "border-rose-300/90 bg-gradient-to-r from-rose-50 to-pink-50 text-rose-900 shadow-sm",
    Icon: HelpCircle,
  },
};

export function UncertaintyBadge({
  level,
  showDescription = false,
}: UncertaintyBadgeProps) {
  const { t } = useLanguage();
  const { wrapper, Icon } = STYLE_MAP[level];

  const label = t.confidence[level];
  const desc =
    level === "clear"
      ? t.confidence.clearDesc
      : level === "needs_verification"
        ? t.confidence.needsVerificationDesc
        : t.confidence.uncertainDesc;

  return (
    <div className="inline-flex flex-col gap-1.5">
      <span
        className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${wrapper}`}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
      {showDescription ? (
        <span className="text-xs leading-relaxed text-slate-600">{desc}</span>
      ) : null}
    </div>
  );
}
