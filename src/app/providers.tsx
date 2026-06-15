"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { dict, DEFAULT_LOCALE, type Locale, type Dict } from "@/lib/i18n";

type I18nContext = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: Dict;
};

const Ctx = createContext<I18nContext | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    const saved = (typeof window !== "undefined" &&
      localStorage.getItem("locale")) as Locale | null;
    if (saved === "az" || saved === "ru") setLocaleState(saved);
  }, []);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    if (typeof window !== "undefined") {
      localStorage.setItem("locale", l);
      document.documentElement.lang = l;
    }
  };

  return (
    <Ctx.Provider value={{ locale, setLocale, t: dict[locale] }}>
      {children}
    </Ctx.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
