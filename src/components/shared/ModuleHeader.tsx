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
  gradientClass = "from-blue-600 via-indigo-600 to-violet-600",
}: ModuleHeaderProps) {
  const { t } = useLanguage();

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradientClass} p-6 text-white shadow-xl sm:p-8`}
    >
      {/* Ambient highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-white/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-white/10 blur-2xl"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-white shadow-lg ring-1 ring-white/30 backdrop-blur-md ${accentClass}`}
          >
            <Icon className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-300/60 bg-lime-400/20 px-3 py-1 text-xs font-bold text-lime-100 backdrop-blur-sm">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            {t.demo.fictionalTag}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.demo.aiReadyTag}
          </span>
        </div>
      </div>

      <p className="relative mt-4 max-w-3xl text-base leading-relaxed text-white/90">
        {subtitle}
      </p>
    </div>
  );
}
