"use client";

import Link from "next/link";
import { Globe2, Heart, ShieldCheck, Waypoints } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import type { Language, LocalizedText } from "@/types/bridge";

const LANG_SWITCH_BTNS: Array<{ code: Language; label: string }> = [
  { code: "en", label: "English" },
  { code: "bn", label: "বাংলা" },
  { code: "hi", label: "हिन्दी" },
];

const STRIP_TITLE: LocalizedText = {
  en: "Now in 3 Languages!",
  bn: "এখন ৩টি ভাষায়!",
  hi: "अब 3 भाषाओं में!",
};

const STRIP_MOTTO: LocalizedText = {
  en: "One Platform. Everyone's Bridge.",
  bn: "একটি প্ল্যাটফর্ম। সবার সেতু।",
  hi: "एक मंच। सबका सेतु।",
};

export function Footer() {
  const { language, setLanguage, t, pick } = useLanguage();

  return (
    <footer className="relative mt-12 overflow-hidden">
      {/* Vibrant Blue-Violet Ribbon Banner matching reference bottom bar */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white shadow-lg">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-cyan-400/20 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -bottom-12 h-40 w-40 rounded-full bg-fuchsia-400/20 blur-2xl"
        />
        <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 sm:flex-row sm:px-6">
          <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-bold sm:text-base">
            <Globe2 className="h-5 w-5 text-sky-200" aria-hidden="true" />
            <span>{pick(STRIP_TITLE)}</span>
            <span className="text-white/40">|</span>
            {LANG_SWITCH_BTNS.map((item, i) => (
              <span key={item.code} className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setLanguage(item.code)}
                  className={`rounded-lg px-2 py-0.5 transition ${
                    language === item.code
                      ? "bg-white/25 text-white underline underline-offset-4"
                      : "text-white/85 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
                {i < LANG_SWITCH_BTNS.length - 1 ? (
                  <span className="text-white/40">|</span>
                ) : null}
              </span>
            ))}
          </div>

          <p className="inline-flex items-center gap-1.5 text-sm font-semibold italic text-sky-100 sm:text-base">
            <span>{pick(STRIP_MOTTO)}</span>
            <Heart className="h-4 w-4 text-rose-200" aria-hidden="true" />
          </p>
        </div>
      </div>

      {/* Compact clean light footer preserving safety notes & links */}
      <div className="border-t border-sky-200/70 bg-gradient-to-b from-sky-50/70 to-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
                <Waypoints className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-bold text-slate-900">
                {t.meta.siteName} — {t.meta.tagline}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">
              {t.footer.mission}
            </p>
            <span className="inline-flex items-center rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
              {t.footer.builtFor}
            </span>
          </div>

          <div className="space-y-2.5 md:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t.footer.modulesHeading}
            </h3>
            <ul className="space-y-2 text-sm font-medium text-slate-700">
              <li>
                <Link href="/medical" className="transition hover:text-blue-600">
                  {t.nav.medical}
                </Link>
              </li>
              <li>
                <Link href="/emergency" className="transition hover:text-rose-600">
                  {t.nav.emergency}
                </Link>
              </li>
              <li>
                <Link href="/daily-life" className="transition hover:text-emerald-600">
                  {t.nav.dailyLife}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-sky-200/80 bg-white/90 p-5 shadow-sm md:col-span-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>{t.footer.safetyHeading}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {t.footer.safetyNote}
            </p>
            <p className="text-xs leading-relaxed text-slate-500">
              {t.footer.architectureNote}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
