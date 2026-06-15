"use client";

import { useI18n } from "@/app/providers";
import { LOCALES, localeFlags, localeLabels } from "@/lib/i18n";

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useI18n();
  return (
    <div className="inline-flex items-center rounded-full border border-slate-200 bg-white p-1 shadow-sm">
      {LOCALES.map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all ${
            locale === l
              ? "bg-brand-600 text-white shadow-sm"
              : "text-ink-soft hover:bg-slate-50"
          }`}
          aria-pressed={locale === l}
        >
          <span aria-hidden>{localeFlags[l]}</span>
          {!compact && <span className="hidden sm:inline">{localeLabels[l]}</span>}
          <span className="sm:hidden uppercase">{l}</span>
        </button>
      ))}
    </div>
  );
}
