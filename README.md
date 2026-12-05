# SETU — Universal Bridge

Built for **PromptWars × Hoollow**.

SETU transforms messy human inputs into clear, structured, and trustworthy actions for societal benefit across Bengali (`বাংলা`) and English.

## Modules

1. **Medical Bridge (`/medical`)** — Organizes prescription photos (local preview in Demo Mode) and shorthand text into structured medicine cards, explicitly flagging illegible or uncertain entries and suggesting questions for a pharmacist or doctor.
2. **Emergency Bridge (`/emergency`)** — Structures chaotic Bengali and English emergency messages into urgency levels, immediate safe actions, things to avoid, missing location/medical details, and reference helplines.
3. **Daily Life Bridge (`/daily-life`)** — Shows fictional demo scenarios or live Open-Meteo weather and CAMS air-quality model data for a manually entered or user-approved location. Users can request a separate daily guidance plan based only on the displayed data and symptoms they choose to share. Live suggestions are AI-generated, not medically verified; stale or missing values are not treated as current or safe.

## Demo Mode & Safety Guardrails

- **Demo Mode Active**: Demo scenarios and weather/AQI samples are fictional. Live Daily Life lookups require demo mode to be disabled and use Open-Meteo's free API, which is limited to non-commercial use under its terms.
- **Explicit Uncertainty**: Unclear handwriting, missing street addresses, and unverified dosages are labeled clearly so users verify with professionals.
- **Server-Only AI Boundary**: `src/lib/ai/geminiClient.ts` uses `import "server-only"` and reads `GEMINI_API_KEY` strictly on the server (never `NEXT_PUBLIC_`).

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
