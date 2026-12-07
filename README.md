# SETU — Universal Bridge

**Built for PromptWars × Hoollow**

> *Turning Human Intent into Meaningful Action.*

**SETU** is a multilingual, accessibility-first web platform that transforms messy, stressful, or fragmented human inputs—handwritten prescriptions, urgent crisis messages, and everyday environmental symptoms—into clear, structured, and verifiable guidance.

---

## 1. Problem Statement & Solution

In critical everyday moments, people and families often face complex information barriers:
- **Rushed handwritten prescriptions** with unclear dosages or unfamiliar brand names.
- **Panicked emergency messages** written in local languages without clear next steps or missing location details.
- **Changing weather, heat, and air-quality risks** that are hard to connect to personal daily symptoms.

**SETU's solution** acts as a structured verification bridge between people and complex systems. Rather than guessing missing details or hiding behind technical jargon, SETU organizes inputs into high-contrast, confidence-labeled action cards across **English**, **বাংলা (Bengali)**, and **हिन्दी (Hindi)**.

---

## 2. Core Modules

### 1. Medical Bridge (`/medical`)
- Accepts prescription photos and raw shorthand text.
- Organizes medicines into structured cards (generic name, dosage schedule, meal timing, duration, and purpose).
- Explicitly flags unclear or illegible segments (`Clear`, `Needs Verification`, `Uncertain`) and suggests concrete verification questions for a doctor or pharmacist.
- Includes local browser-persisted medicine reminders (`MedicineReminderManager`).

### 2. Emergency Bridge (`/emergency`)
- Structures urgent messages in English, Bengali, and Hindi into urgency levels, detected situation, location clues, numbered immediate safe steps, things to avoid, and missing/uncertain information.
- Provides country-aware emergency helplines and SOS actions (`EmergencySosActions`) alongside connection status awareness.

### 3. Daily Life Bridge (`/daily-life`)
- Displays fictional environmental demo snapshots or live Open-Meteo weather and CAMS air-quality model data for a manually searched or user-approved geolocation.
- Pairs weather/AQI metrics with reported symptoms to generate prioritized daily precautions, care triggers, and an optional daily guidance plan (`/api/daily-life/guidance`), with freshness checks so stale/missing values are never presented as current.

---

## 3. Key Features

- **Full Trilingual Support (EN / বাংলা / हिन्दी)**: Instant interface and content switching across English, Bengali, and Hindi, persisted in `localStorage` with dynamic `<html lang>` updates.
- **Voice Interaction**: Built-in speech-to-text input (`VoiceInput`) and text-to-speech playback (`VoiceOutput`) using Web Speech APIs.
- **Server-Side AI Integration**: Powered by `@google/genai` inside server-only modules (`import "server-only"`) with dedicated safety checks for emergency and daily-life outputs.
- **Progressive Web App (PWA)**: Installable web manifest (`public/manifest.webmanifest`), service worker registration (`PwaServiceWorkerRegistration`), and a trilingual offline emergency fallback page (`public/offline.html`).
- **Epistemic Honesty & Safety**: Explicit uncertainty badges, prominent medical/emergency disclaimers, and visible Demo vs. Live mode indicators on every page.

---

## 4. Technology Stack

- **Framework**: Next.js 15 (App Router) & React 19
- **Language**: TypeScript 5 (`strict` mode)
- **Styling & Icons**: Tailwind CSS 3, Lucide React
- **AI SDK**: `@google/genai` (server-only boundary via `server-only`)
- **Typography**: `Plus Jakarta Sans`, `Noto Sans Bengali`, `Noto Sans Devanagari`, `JetBrains Mono` (`next/font/google`)

---

## 5. Architecture & Project Structure

All AI calls and private keys are isolated on the server inside Next.js App Router API routes—never exposed to browser code.

```text
src/
├── app/
│   ├── page.tsx                        # Homepage
│   ├── medical/page.tsx                # Medical Bridge page
│   ├── emergency/page.tsx              # Emergency Bridge page
│   ├── daily-life/page.tsx             # Daily Life Bridge page
│   ├── layout.tsx                      # Root layout, fonts, language & PWA setup
│   └── api/
│       ├── medical/route.ts            # Medical text/image analysis endpoint
│       ├── emergency/route.ts          # Emergency triage endpoint
│       ├── daily-life/route.ts         # Weather/AQI & scenario endpoint
│       ├── daily-life/guidance/route.ts# Daily guidance plan endpoint
│       └── health/route.ts             # Health check endpoint
├── components/
│   ├── landing/LandingPageClient.tsx   # Homepage UI
│   ├── medical/                        # Medical Bridge UI & reminder manager
│   ├── emergency/                      # Emergency Bridge UI & SOS actions
│   ├── daily-life/                     # Daily Life Bridge UI
│   ├── voice/                          # VoiceInput & VoiceOutput components
│   ├── pwa/                            # Service worker registration
│   └── shared/                         # Navbar, DemoBanner, Footer, LanguageProvider, badges
├── data/                               # Fictional demo datasets (EN/BN/HI)
├── hooks/                              # Speech recognition & synthesis hooks
├── lib/
│   ├── ai/                             # Server-only Gemini client & safety guards
│   ├── i18n/                           # Trilingual dictionary & types
│   ├── storage/                        # Local browser storage helpers
│   ├── dailyLifeFreshness.ts           # Environmental data freshness validation
│   └── emergencyContacts.ts            # Regional emergency helpline mappings
└── types/                              # Shared TypeScript interfaces
```

---

## 6. Setup & Environment Variables

### Prerequisites
- Node.js 20+ and npm

### Installation & Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` in your browser.

### Environment Configuration (`.env.example`)
Copy `.env.example` to `.env.local`. Never commit `.env.local` or prefix server secrets with `NEXT_PUBLIC_`.

```env
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
SETU_DEMO_MODE=true
```

- `SETU_DEMO_MODE=true`: Runs the app safely with fictional sample datasets and demo responses without requiring a live Gemini API key.
- `SETU_DEMO_MODE=false`: Enables live server-side Gemini analysis (requires a valid `GEMINI_API_KEY`) and live Open-Meteo weather/AQI lookups.

### Useful Scripts

```bash
npm run typecheck   # TypeScript type checking (tsc --noEmit)
npm run lint        # ESLint check (next lint)
npm run build       # Production build
npm run start       # Start production server
```

---

## 7. Safety Limitations & Demo / Live Mode

- **Not a Substitute for Professional Care**: SETU provides informational structure only. It does not diagnose conditions, prescribe treatment, or replace doctors, pharmacists, or emergency responders.
- **No Fabricated Certainty**: Illegible prescription lines, incomplete emergency addresses, and unverified dosages are explicitly marked as uncertain or needing verification.
- **Cannot Place Emergency Calls**: SETU displays regional emergency numbers and `tel:` links, but call completion depends entirely on the user's device, carrier, and network.
- **Demo Mode vs. Live Mode**:
  - In **Demo Mode**, prescription samples, emergency scenarios, and weather/AQI snapshots are **fictional examples** and are visibly labeled as such.
  - In **Live Mode**, Daily Life environmental lookups use Open-Meteo's free API (non-commercial use under its terms) and AI guidance is clearly marked as AI-generated rather than medically verified.
