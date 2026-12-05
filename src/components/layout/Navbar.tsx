"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CloudSun,
  Globe2,
  HeartPulse,
  Home,
  Menu,
  ShieldAlert,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import type { Language } from "@/types/bridge";

const LANGUAGE_OPTIONS: Array<{ code: Language; label: string; nativeTitle: string }> = [
  { code: "en", label: "EN", nativeTitle: "English" },
  { code: "bn", label: "বাংলা", nativeTitle: "Bengali" },
  { code: "hi", label: "हिन्दी", nativeTitle: "Hindi" },
];

export function Navbar({ isDemoMode }: { isDemoMode: boolean }) {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      href: "/",
      label: t.nav.home,
      icon: Home,
      iconColor: "text-blue-600",
      activeClass: "border border-blue-200 bg-sky-100/90 text-slate-900 shadow-sm",
    },
    {
      href: "/medical",
      label: t.nav.medical,
      icon: HeartPulse,
      iconColor: "text-rose-500",
      activeClass: "border border-blue-200 bg-blue-50 text-blue-800 shadow-sm",
    },
    {
      href: "/emergency",
      label: t.nav.emergency,
      icon: ShieldAlert,
      iconColor: "text-red-500",
      activeClass: "border border-rose-200 bg-rose-50 text-rose-800 shadow-sm",
    },
    {
      href: "/daily-life",
      label: t.nav.dailyLife,
      icon: CloudSun,
      iconColor: "text-amber-500",
      activeClass: "border border-emerald-200 bg-emerald-50 text-emerald-800 shadow-sm",
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-sky-200/70 bg-gradient-to-r from-sky-50/90 via-white/85 to-indigo-50/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Custom SETU Bridge Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 via-white to-blue-100 p-1 shadow-sm ring-1 ring-sky-200/80 transition-transform duration-200 group-hover:scale-105">
            <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
              <defs>
                <linearGradient id="setuLogoSun" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FACC15" />
                  <stop offset="100%" stopColor="#F97316" />
                </linearGradient>
                <linearGradient id="setuLogoBridge" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="50%" stopColor="#4F46E5" />
                  <stop offset="100%" stopColor="#0EA5E9" />
                </linearGradient>
              </defs>
              <circle cx="24" cy="18" r="10" fill="url(#setuLogoSun)" opacity="0.9" />
              <path
                d="M4 31 Q24 17 44 31"
                fill="none"
                stroke="url(#setuLogoBridge)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <line x1="15" y1="14" x2="15" y2="34" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
              <line x1="33" y1="14" x2="33" y2="34" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
              <path
                d="M6 34 H42"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path
                d="M7 39 Q16 36 24 39 T41 39"
                fill="none"
                stroke="#0EA5E9"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
              {t.meta.siteName}
            </span>
            <span className="text-[11px] font-semibold text-slate-600">
              {t.meta.tagline}
            </span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1.5 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isActive
                    ? item.activeClass
                    : "text-slate-700 hover:bg-white/80 hover:text-slate-900"
                }`}
              >
                <Icon className={`h-4 w-4 ${item.iconColor}`} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {/* Trilingual Language Selector */}
          <div className="hidden items-center gap-1.5 sm:flex">
            <Globe2 className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <div
              role="group"
              aria-label={t.nav.languageLabel}
              className="inline-flex items-center rounded-full border border-sky-200/90 bg-white/85 p-0.5 shadow-sm"
            >
              {LANGUAGE_OPTIONS.map((option) => {
                const active = language === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => setLanguage(option.code)}
                    aria-pressed={active}
                    title={option.nativeTitle}
                    className={`min-h-[30px] rounded-full px-2.5 py-1 text-xs font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      active
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm"
                        : "text-slate-700 hover:text-blue-700"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile compact language selector */}
          <div
            role="group"
            aria-label={t.nav.languageLabel}
            className="inline-flex items-center rounded-full border border-sky-200/90 bg-white/85 p-0.5 shadow-sm sm:hidden"
          >
            {LANGUAGE_OPTIONS.map((option) => {
              const active = language === option.code;
              return (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => setLanguage(option.code)}
                  aria-pressed={active}
                  title={option.nativeTitle}
                  className={`min-h-[28px] rounded-full px-2 py-0.5 text-[11px] font-bold transition ${
                    active
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                      : "text-slate-700"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {/* Lime-green DEMO MODE Pill matching reference */}
          <span
            className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-lime-400 to-emerald-500 px-3 py-1.5 font-mono text-[11px] font-extrabold tracking-wide text-slate-900 shadow-sm sm:inline-flex"
            title={isDemoMode ? t.demo.bannerTitle : t.demo.liveBannerTitle}
          >
            <span className="h-2 w-2 rounded-full bg-yellow-200 ring-2 ring-white/60" aria-hidden="true" />
            <span>{isDemoMode ? t.demo.badge : t.demo.liveBadge}</span>
          </span>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-white text-slate-700 shadow-sm transition hover:bg-sky-50 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-sky-100 bg-white/95 px-4 py-3 backdrop-blur-xl lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? item.activeClass
                      : "text-slate-700 hover:bg-sky-50"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${item.iconColor}`} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="mt-2 flex items-center justify-between rounded-xl border border-lime-300 bg-lime-50 px-3 py-2 text-xs font-bold text-slate-900 sm:hidden">
              <span>{t.demo.badge}</span>
              <span className="text-[11px] font-medium text-slate-700">
                {t.demo.fictionalTag}
              </span>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
