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
    wrapper: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Icon: CheckCircle2,
  },
  needs_verification: {
    wrapper: "bg-amber-50 text-amber-900 border-amber-300",
    Icon: AlertTriangle,
  },
  uncertain: {
    wrapper: "bg-rose-50 text-rose-900 border-rose-300",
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
    <div className="inline-flex flex-col gap-1">
      <span
        className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${wrapper}`}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
      {showDescription ? (
        <span className="text-xs text-ink-subtle">{desc}</span>
      ) : null}
    </div>
  );
}
