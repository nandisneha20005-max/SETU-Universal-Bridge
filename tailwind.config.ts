import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-jakarta)",
          "var(--font-bengali)",
          "var(--font-devanagari)",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        // Core vibrant palette
        violet: {
          50: "#F5F3FF",
          100: "#EDE9FE",
          200: "#DDD6FE",
          400: "#A78BFA",
          500: "#8B5CF6",
          600: "#7C3AED",
          700: "#6D28D9",
          800: "#5B21B6",
          900: "#4C1D95",
        },
        electric: {
          50: "#EFF6FF",
          100: "#DBEAFE",
          300: "#93C5FD",
          400: "#60A5FA",
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1D4ED8",
        },
        turquoise: {
          50: "#F0FFFE",
          100: "#CCFFFE",
          200: "#99F6E4",
          400: "#2DD4BF",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
        },
        coral: {
          50: "#FFF5F5",
          100: "#FFE4E4",
          300: "#FCA5A5",
          400: "#F87171",
          500: "#EF4444",
          600: "#DC2626",
          700: "#B91C1C",
        },
        // Module color identities
        medical: {
          light: "#EFF6FF",
          mid: "#BFDBFE",
          base: "#3B82F6",
          deep: "#1D4ED8",
          glow: "rgba(59,130,246,0.3)",
        },
        emergency: {
          light: "#FFF1F2",
          mid: "#FECDD3",
          base: "#F43F5E",
          deep: "#BE123C",
          orange: "#F97316",
          glow: "rgba(244,63,94,0.3)",
        },
        daily: {
          light: "#F0FDF4",
          mid: "#BBF7D0",
          base: "#10B981",
          deep: "#065F46",
          teal: "#14B8A6",
          glow: "rgba(16,185,129,0.3)",
        },
        // Legacy compat
        paper: "#F8FAFC",
        navy: {
          950: "#0F0A2E",
          900: "#1E1050",
          800: "#2D1A73",
        },
        ink: {
          DEFAULT: "#1E1B4B",
          muted: "#6B7280",
          subtle: "#9CA3AF",
        },
        bridge: {
          50: "#F0FFFE",
          100: "#CCFFFE",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
          800: "#115E59",
        },
      },
      backgroundImage: {
        "hero-gradient":
          "linear-gradient(135deg, #667eea 0%, #764ba2 30%, #f093fb 60%, #f5576c 100%)",
        "violet-blue":
          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        "blue-cyan":
          "linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)",
        "coral-orange":
          "linear-gradient(135deg, #F43F5E 0%, #F97316 100%)",
        "teal-green":
          "linear-gradient(135deg, #14B8A6 0%, #10B981 100%)",
        "glass":
          "linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.08) 100%)",
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "glow-pulse": "glowPulse 3s ease-in-out infinite",
        "slide-up": "slideUp 0.5s ease-out",
        "fade-in": "fadeIn 0.4s ease-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        glowPulse: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      boxShadow: {
        "glass": "0 8px 32px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.3)",
        "glow-violet": "0 0 40px rgba(139,92,246,0.4), 0 4px 24px rgba(0,0,0,0.1)",
        "glow-blue": "0 0 40px rgba(59,130,246,0.35), 0 4px 24px rgba(0,0,0,0.1)",
        "glow-coral": "0 0 40px rgba(244,63,94,0.35), 0 4px 24px rgba(0,0,0,0.1)",
        "glow-teal": "0 0 40px rgba(20,184,166,0.35), 0 4px 24px rgba(0,0,0,0.1)",
        "card": "0 4px 20px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.05)",
        "card-hover": "0 12px 40px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
