"use client";

import { useI18n } from "@/app/providers";

export type Material = {
  id: number;
  section: string;
  category: string | null;
  level: string | null;
  title: string;
  description: string | null;
  file_path: string | null;
  file_name: string | null;
  link: string | null;
};

export default function CabinetMaterialCard({
  m,
  done,
  onToggle,
}: {
  m: Material;
  done: boolean;
  onToggle: (id: number) => void;
}) {
  const { t } = useI18n();
  const href = m.link || m.file_path || null;

  return (
    <div className={`card card-hover flex flex-col ${done ? "ring-1 ring-brand-300" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-bold leading-snug text-ink">{m.title}</h4>
        {done && <span className="shrink-0 text-lg">✅</span>}
      </div>
      {m.description && <p className="mt-2 text-sm text-ink-soft">{m.description}</p>}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost px-4 py-2 text-xs"
          >
            {m.link ? `▶ ${t.cabinet.open}` : `⬇ ${t.cabinet.download}`}
          </a>
        ) : (
          <span className="text-xs text-ink-muted">{t.common.noFile}</span>
        )}
        <button
          onClick={() => onToggle(m.id)}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
            done
              ? "bg-brand-600 text-white hover:bg-brand-700"
              : "border border-slate-200 text-ink-soft hover:border-brand-300 hover:text-brand-700"
          }`}
        >
          {done ? `✓ ${t.cabinet.done}` : t.cabinet.markDone}
        </button>
      </div>
    </div>
  );
}
