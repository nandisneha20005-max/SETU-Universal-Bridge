"use client";

import { FlaskConical } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";

export function DemoBanner({ isDemoMode }: { isDemoMode: boolean }) {
  const { t } = useLanguage();
  const badge = isDemoMode ? t.demo.badge : t.demo.liveBadge;
  const title = isDemoMode ? t.demo.bannerTitle : t.demo.liveBannerTitle;
  const description = isDemoMode
    ? t.demo.bannerDescription
    : t.demo.liveBannerDescription;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-sky-200/70 bg-gradient-to-r from-sky-50/95 via-white/90 to-emerald-50/80"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-1.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <span className="inline-flex items-center gap-1 rounded-full border border-lime-400/70 bg-lime-100 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-900">
            <FlaskConical className="h-3 w-3 text-emerald-700" aria-hidden="true" />
            {badge}
          </span>
          <span>{title}</span>
        </div>
        <p className="text-[11px] text-slate-600 sm:text-right">
          {description}
        </p>
      </div>
    </div>
  );
}
