"use client";

import type { LucideIcon } from "lucide-react";
import { FlaskConical, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";

interface ModuleHeaderProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  accentClass: string;
  gradientClass?: string;
}

export function ModuleHeader({
  title,
  subtitle,
  icon: Icon,
  accentClass,
  gradientClass = "from-blue-50 via-white to-cyan-50",
}: ModuleHeaderProps) {
  const { t } = useLanguage();

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-white bg-gradient-to-br ${gradientClass} p-6 shadow-card backdrop-blur-xl sm:p-8`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sky-300/20 blur-3xl"
      />
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg ${accentClass}`}
          >
            <Icon className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-400/70 bg-lime-100/90 px-3 py-1 text-xs font-bold text-slate-900">
            <FlaskConical className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            {t.demo.fictionalTag}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white/90 px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.demo.aiReadyTag}
          </span>
        </div>
      </div>

      <p className="relative mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
        {subtitle}
      </p>
    </div>
  );
}
