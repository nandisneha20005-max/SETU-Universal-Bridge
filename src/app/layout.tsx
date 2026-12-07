import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Noto_Sans_Bengali,
  Noto_Sans_Devanagari,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { DemoBanner } from "@/components/shared/layout/DemoBanner";
import { Footer } from "@/components/shared/layout/Footer";
import { Navbar } from "@/components/shared/layout/Navbar";
import { LanguageProvider } from "@/components/shared/LanguageProvider";
import { PwaServiceWorkerRegistration } from "@/components/pwa/PwaServiceWorkerRegistration";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  variable: "--font-bengali",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  variable: "--font-devanagari",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SETU — Universal Bridge | PromptWars × Hoollow",
  description:
    "SETU turns human intent into meaningful action across Medical, Emergency, and Daily Life bridges in English, Bengali, and Hindi.",
  applicationName: "SETU",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "SETU",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDemoMode = process.env.SETU_DEMO_MODE !== "false";

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${notoBengali.variable} ${notoDevanagari.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-gradient-to-b from-sky-100/75 via-slate-50 to-sky-50/80 font-sans text-slate-900 antialiased">
        <LanguageProvider>
          <PwaServiceWorkerRegistration />
          <div className="flex min-h-screen flex-col">
            <Navbar isDemoMode={isDemoMode} />
            <DemoBanner isDemoMode={isDemoMode} />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
