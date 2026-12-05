"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DICTIONARY } from "@/lib/i18n/dictionary";
import type { Dictionary } from "@/lib/i18n/types";
import type { Language, LocalizedText } from "@/types/bridge";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Dictionary;
  pick: (text: LocalizedText) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = "setu-language";

function isSupportedLanguage(value: string | null): value is Language {
  return value === "en" || value === "bn" || value === "hi";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isSupportedLanguage(saved)) {
        setLanguageState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors.
    }
  };

  const value: LanguageContextValue = {
    language,
    setLanguage,
    t: DICTIONARY[language],
    pick: (text: LocalizedText) => text[language],
  };

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
