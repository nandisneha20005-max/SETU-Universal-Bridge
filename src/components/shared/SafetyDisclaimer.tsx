"use client";

import { AlertOctagon, ShieldAlert } from "lucide-react";

interface SafetyDisclaimerProps {
  title: string;
  body: string;
  variant?: "amber" | "crimson";
}

export function SafetyDisclaimer({
  title,
  body,
  variant = "amber",
}: SafetyDisclaimerProps) {
  const isCrimson = variant === "crimson";
  const Icon = isCrimson ? AlertOctagon : ShieldAlert;

  return (
    <section
      aria-label={title}
      className={`relative overflow-hidden rounded-2xl border p-4 shadow-sm backdrop-blur-md sm:p-5 ${
        isCrimson
          ? "border-rose-300/80 bg-gradient-to-r from-rose-50/95 via-orange-50/90 to-red-50/95 text-rose-950"
          : "border-amber-300/80 bg-gradient-to-r from-amber-50/95 via-yellow-50/85 to-orange-50/90 text-amber-950"
      }`}
    >
      <div className="relative flex items-start gap-3.5">
        <div
          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${
            isCrimson
              ? "bg-gradient-to-br from-rose-500 to-orange-500 text-white"
              : "bg-gradient-to-br from-amber-500 to-orange-500 text-white"
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
          <p className="text-sm leading-relaxed opacity-90">{body}</p>
        </div>
      </div>
    </section>
  );
}
