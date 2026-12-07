"use client";

import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  HeartPulse,
  Play,
  Rocket,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageProvider";
import type { LocalizedText } from "@/types/bridge";

export function LandingPageClient() {
  const { language, t, pick } = useLanguage();

  const messyBadge: LocalizedText = {
    en: "Messy Input",
    bn: "অগোছালো ইনপুট",
    hi: "अव्यवस्थित इनपुट",
  };

  const phoneMsg: LocalizedText = {
    en: "জ্বর কি করব?",
    bn: "জ্বর কি করব?",
    hi: "बुखार में क्या करूँ?",
  };

  const guidanceTitle: LocalizedText = {
    en: "Actionable Guidance",
    bn: "কার্যকর নির্দেশনা",
    hi: "उपयोगी मार्गदर्शन",
  };

  const guidanceBullets: LocalizedText[] = [
    {
      en: "Medicine Information",
      bn: "ওষুধের তথ্য",
      hi: "दवा की जानकारी",
    },
    {
      en: "Safety Instructions",
      bn: "নিরাপত্তা নির্দেশনা",
      hi: "सुरक्षा निर्देश",
    },
    {
      en: "Next Steps",
      bn: "পরবর্তী পদক্ষেপ",
      hi: "अगले कदम",
    },
  ];

  const moduleCards = [
    {
      href: "/medical",
      title: t.nav.medical,
      description: {
        en: "Understand prescriptions, medicines and health advice.",
        bn: "প্রেসক্রিপশন, ওষুধ এবং স্বাস্থ্য পরামর্শ সহজে বুঝুন।",
        hi: "प्रिस्क्रिप्शन, दवाइयाँ और स्वास्थ्य सलाह आसानी से समझें।",
      },
      cta: {
        en: "Get Started",
        bn: "শুরু করুন",
        hi: "शुरू करें",
      },
      gradient: "from-blue-600 via-blue-500 to-cyan-500",
      ctaText: "text-blue-700",
      iconType: "medical" as const,
    },
    {
      href: "/emergency",
      title: t.nav.emergency,
      description: {
        en: "Get immediate help, safety steps and helplines.",
        bn: "তাৎক্ষণিক সাহায্য, নিরাপত্তার ধাপ এবং হেল্পলাইন পান।",
        hi: "तुरंत सहायता, सुरक्षा कदम और हेल्पलाइन प्राप्त करें।",
      },
      cta: {
        en: "Get Help",
        bn: "সাহায্য নিন",
        hi: "मदद लें",
      },
      gradient: "from-red-600 via-rose-500 to-orange-500",
      ctaText: "text-red-600",
      iconType: "emergency" as const,
    },
    {
      href: "/daily-life",
      title: t.nav.dailyLife,
      description: {
        en: "Get weather, air quality and daily life precautions.",
        bn: "আবহাওয়া, বায়ুমান এবং দৈনন্দিন সতর্কতা জানুন।",
        hi: "मौसम, वायु गुणवत्ता और दैनिक जीवन की सावधानियाँ जानें।",
      },
      cta: {
        en: "Explore",
        bn: "দেখুন",
        hi: "देखें",
      },
      gradient: "from-emerald-600 via-green-500 to-teal-500",
      ctaText: "text-emerald-700",
      iconType: "daily" as const,
    },
  ];

  const stepStyles = [
    {
      Icon: Upload,
      box: "bg-indigo-50 text-indigo-600 border-indigo-100",
      badge: "bg-blue-600 text-white",
    },
    {
      Icon: Brain,
      box: "bg-sky-50 text-blue-600 border-sky-100",
      badge: "bg-indigo-600 text-white",
    },
    {
      Icon: ShieldCheck,
      box: "bg-emerald-50 text-emerald-600 border-emerald-100",
      badge: "bg-emerald-600 text-white",
    },
    {
      Icon: HeartPulse,
      box: "bg-rose-50 text-rose-500 border-rose-100",
      badge: "bg-blue-600 text-white",
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* ═══════════════════════════════════════════════════════════
          HERO SECTION — Bright Sky-Blue & White with Bridge Illustration
      ═══════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-100 via-blue-50/90 to-white/40 pb-20 pt-10 sm:pb-24 sm:pt-14">
        {/* Stylized SVG Suspension Bridge & Sunlit Clouds Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-45"
        >
          <svg
            viewBox="0 0 1440 520"
            preserveAspectRatio="xMidYMax slice"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="heroSkyGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#FDE68A" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="heroBridgeSpan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.25" />
                <stop offset="50%" stopColor="#64748B" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.25" />
              </linearGradient>
              <linearGradient id="heroGlowArc" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FBBF24" stopOpacity="0" />
                <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect width="1440" height="520" fill="url(#heroSkyGlow)" />
            {/* Soft clouds */}
            <ellipse cx="260" cy="110" rx="180" ry="42" fill="#FFFFFF" opacity="0.65" />
            <ellipse cx="1160" cy="95" rx="210" ry="46" fill="#FFFFFF" opacity="0.6" />
            {/* Distant skyline */}
            <path
              d="M950 420 V290 H990 V255 H1035 V310 H1075 V230 H1125 V320 H1170 V270 H1215 V420 Z"
              fill="#CBD5E1"
              opacity="0.45"
            />
            {/* Suspension Bridge Towers & Cables */}
            <rect x="650" y="165" width="16" height="240" rx="4" fill="#64748B" opacity="0.35" />
            <rect x="980" y="190" width="14" height="215" rx="4" fill="#64748B" opacity="0.3" />
            <path
              d="M280 350 Q658 175 658 175 Q820 310 987 195 Q1160 300 1320 345"
              fill="none"
              stroke="url(#heroBridgeSpan)"
              strokeWidth="4"
            />
            <line x1="250" y1="355" x2="1360" y2="355" stroke="#64748B" strokeWidth="6" opacity="0.3" />
            {/* Golden energy bridge arc */}
            <path
              d="M520 365 Q860 220 1200 355"
              fill="none"
              stroke="url(#heroGlowArc)"
              strokeWidth="4"
            />
            {/* Greenery hills at base */}
            <path
              d="M0 440 Q220 385 450 430 T900 425 T1440 410 V520 H0 Z"
              fill="#86EFAC"
              opacity="0.35"
            />
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Left: Expressive Headline + Subtitle + Two Buttons */}
            <div className="space-y-5 lg:col-span-5">
              {language === "en" ? (
                <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl">
                  Turning Human Intent
                  <br />
                  into{" "}
                  <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                    Meaningful{" "}
                    <span className="relative inline-block">
                      Action.
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 left-0 h-1.5 w-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                      />
                    </span>
                  </span>
                </h1>
              ) : (
                <h1 className="text-3xl font-extrabold leading-[1.18] tracking-tight text-slate-900 sm:text-5xl">
                  {t.landing.heroTitle}
                </h1>
              )}

              <p className="max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg">
                {t.landing.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="#modules"
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                >
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  <span>{t.landing.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <Link
                  href="/medical"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-slate-300/90 bg-white/95 px-6 py-3 text-sm font-bold text-slate-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:bg-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                >
                  <Play className="h-3.5 w-3.5 fill-slate-800" aria-hidden="true" />
                  <span>{t.landing.secondaryCta}</span>
                </Link>
              </div>
            </div>

            {/* Right: Messy Input (Handwritten Slip + Bengali Phone) -> Arrow -> Actionable Guidance */}
            <div className="relative lg:col-span-7">
              <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-3 rounded-3xl border border-white/80 bg-white/40 p-4 shadow-glass backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-5">
                {/* Left cluster: Messy Input badge + Handwritten prescription + Smartphone */}
                <div className="relative flex items-center gap-2.5">
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50/95 px-3 py-1 text-xs font-bold text-amber-900 shadow-sm">
                    {pick(messyBadge)}
                  </span>

                  {/* Tilted Handwritten Prescription Slip */}
                  <div className="-rotate-6 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-lg backdrop-blur-sm">
                    <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold text-slate-400">
                      <span>Rx</span>
                      <span>•••</span>
                    </div>
                    <svg viewBox="0 0 110 88" className="h-24 w-28" aria-hidden="true">
                      <path
                        d="M8 15 Q26 10 42 16 T78 13 T102 17"
                        fill="none"
                        stroke="#64748B"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M10 33 Q32 28 54 34 T95 31"
                        fill="none"
                        stroke="#475569"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M8 50 Q28 45 48 52 T88 49"
                        fill="none"
                        stroke="#64748B"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M12 68 Q34 62 56 69 T96 66"
                        fill="none"
                        stroke="#94A3B8"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  {/* Smartphone displaying Bengali sample message */}
                  <div className="relative w-28 rounded-[1.4rem] border-[3px] border-slate-800 bg-slate-900 p-1.5 shadow-xl">
                    <div className="mx-auto mb-1.5 h-1 w-8 rounded-full bg-slate-700" />
                    <div className="flex h-32 flex-col justify-between rounded-2xl bg-gradient-to-b from-sky-50 to-white p-2.5">
                      <div className="rounded-xl bg-blue-100/90 p-2 text-center text-xs font-bold leading-snug text-slate-900 shadow-sm">
                        {pick(phoneMsg)}
                      </div>
                      <div className="flex items-center justify-end gap-1">
                        <span className="h-4 w-4 rounded-full bg-blue-500/20" />
                        <span className="h-4 w-4 rounded-full bg-indigo-500/20" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Transformation Arrow */}
                <div className="flex shrink-0 items-center justify-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-lg shadow-blue-500/30 sm:rotate-0 rotate-90">
                    <ArrowRight className="h-6 w-6" aria-hidden="true" />
                  </div>
                </div>

                {/* Actionable Guidance Card */}
                <div className="w-full max-w-[240px] rounded-2xl border border-white bg-white/95 p-4 shadow-xl backdrop-blur-md">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">
                      {pick(guidanceTitle)}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {guidanceBullets.map((item) => (
                      <li
                        key={item.en}
                        className="flex items-center gap-2 text-xs font-semibold text-slate-700"
                      >
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-500"
                          aria-hidden="true"
                        />
                        <span>{pick(item)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          THREE FEATURE CARDS — One Row on Desktop
      ═══════════════════════════════════════════════════════════ */}
      <section
        id="modules"
        aria-labelledby="modules-heading"
        className="relative z-10 -mt-10 scroll-mt-20 px-4 sm:px-6"
      >
        <h2 id="modules-heading" className="sr-only">
          {t.landing.modulesHeading}
        </h2>
        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-3">
          {moduleCards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${card.gradient} p-6 text-white shadow-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2`}
            >
              {/* Decorative right-side illustration matching reference */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -right-2 opacity-25 transition-transform duration-300 group-hover:scale-105"
              >
                {card.iconType === "medical" ? (
                  <svg viewBox="0 0 120 120" className="h-32 w-32">
                    <circle cx="70" cy="40" r="24" fill="none" stroke="white" strokeWidth="6" />
                    <path d="M50 56 C40 86 92 92 88 64" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" />
                    <circle cx="88" cy="60" r="8" fill="white" />
                  </svg>
                ) : card.iconType === "emergency" ? (
                  <svg viewBox="0 0 120 120" className="h-32 w-32">
                    <rect x="26" y="48" width="76" height="44" rx="10" fill="white" />
                    <rect x="52" y="34" width="24" height="14" rx="4" fill="white" />
                    <circle cx="44" cy="94" r="9" fill="white" />
                    <circle cx="84" cy="94" r="9" fill="white" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 120 120" className="h-32 w-32">
                    <rect x="28" y="42" width="16" height="58" rx="3" fill="white" />
                    <rect x="50" y="28" width="20" height="72" rx="3" fill="white" />
                    <rect x="76" y="52" width="18" height="48" rx="3" fill="white" />
                    <path d="M12 100 Q60 85 110 100 Z" fill="white" />
                  </svg>
                )}
              </div>

              <div className="relative flex h-full items-start gap-4">
                {/* Left custom SVG badge */}
                <div className="shrink-0 pt-1">
                  {card.iconType === "medical" ? (
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/95 shadow-md">
                      <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
                        <rect x="16" y="6" width="16" height="8" rx="3" fill="#CBD5E1" />
                        <rect x="6" y="12" width="36" height="28" rx="7" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
                        <rect x="21" y="19" width="6" height="14" rx="1.5" fill="#EF4444" />
                        <rect x="17" y="23" width="14" height="6" rx="1.5" fill="#EF4444" />
                      </svg>
                    </div>
                  ) : card.iconType === "emergency" ? (
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm shadow-md">
                      <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
                        <line x1="24" y1="4" x2="24" y2="9" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
                        <line x1="10" y1="10" x2="14" y2="14" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
                        <line x1="38" y1="10" x2="34" y2="14" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
                        <path d="M14 34 V24 A10 10 0 0 1 34 24 V34 Z" fill="#FECDD3" stroke="#FFFFFF" strokeWidth="2" />
                        <rect x="10" y="34" width="28" height="6" rx="3" fill="#FFFFFF" />
                      </svg>
                    </div>
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm shadow-md">
                      <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
                        <circle cx="20" cy="20" r="9" fill="#FACC15" />
                        <path
                          d="M17 34 H35 A6 6 0 0 0 36 22 A8 8 0 0 0 21 20 A6 6 0 0 0 17 34 Z"
                          fill="#FFFFFF"
                        />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Card Copy & Pill CTA */}
                <div className="flex flex-1 flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="text-xl font-extrabold tracking-tight text-white">
                      {card.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-white/90">
                      {pick(card.description)}
                    </p>
                  </div>

                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold ${card.ctaText} shadow-sm transition-transform duration-200 group-hover:translate-x-1`}
                    >
                      <span>{pick(card.cta)}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          HOW SETU WORKS? — Horizontal 4-Step Workflow Card
      ═══════════════════════════════════════════════════════════ */}
      <section
        aria-labelledby="architecture-heading"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14"
      >
        <div className="rounded-3xl border border-sky-100 bg-white/90 p-6 shadow-card backdrop-blur-xl sm:p-8">
          <div className="mb-8 flex items-center justify-center gap-4">
            <div className="hidden h-px flex-1 bg-gradient-to-r from-transparent to-slate-200 sm:block" />
            <h2
              id="architecture-heading"
              className="text-center text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
            >
              {t.landing.architectureHeading}
            </h2>
            <div className="hidden h-px flex-1 bg-gradient-to-l from-transparent to-slate-200 sm:block" />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.landing.architectureSteps.map((step, index) => {
              const style = stepStyles[index % stepStyles.length];
              const Icon = style.Icon;
              return (
                <div
                  key={step.step}
                  className="relative flex items-start gap-3.5 rounded-2xl p-2 transition hover:bg-sky-50/50"
                >
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border shadow-sm ${style.box}`}
                  >
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </div>

                  <div className="space-y-1 pr-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-extrabold ${style.badge}`}
                      >
                        {step.step}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>

                  {index < t.landing.architectureSteps.length - 1 ? (
                    <div
                      aria-hidden="true"
                      className="absolute -right-3 top-7 hidden text-indigo-400 lg:block"
                    >
                      <ArrowRight className="h-5 w-5" />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
