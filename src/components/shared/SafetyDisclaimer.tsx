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
      className={`rounded-2xl border p-4 sm:p-5 ${
        isCrimson
          ? "border-rose-200 bg-rose-50/90 text-rose-950"
          : "border-amber-200 bg-amber-50/90 text-amber-950"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 rounded-xl p-2 ${
            isCrimson ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-bold sm:text-base">{title}</h2>
          <p className="text-sm leading-relaxed opacity-90">{body}</p>
        </div>
      </div>
    </section>
  );
}
