"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useI18n } from "../providers";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import WhatsAppButton from "@/components/WhatsAppButton";
import CabinetMaterialCard, { type Material } from "@/components/CabinetMaterialCard";

type SectionKey =
  | "progress"
  | "library"
  | "reading"
  | "listening"
  | "videos"
  | "worksheets"
  | "speaking"
  | "homework";

type Progress = {
  total: number;
  completed: number;
  percent: number;
  points: number;
  completedIds: number[];
  badges: { id: string; icon: string; name: string; earned: boolean }[];
};

type Homework = {
  id: number;
  title: string;
  description: string | null;
  due_date: string | null;
};

export default function CabinetPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [section, setSection] = useState<SectionKey>("progress");
  const [materials, setMaterials] = useState<Material[]>([]);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [homework, setHomework] = useState<Homework[]>([]);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  async function loadProgress() {
    const p = await fetch("/api/progress").then((r) => r.json());
    setProgress(p);
  }

  useEffect(() => {
    (async () => {
      const me = await fetch("/api/auth/me").then((r) => r.json());
      if (!me.user || me.user.role !== "student") {
        router.replace("/login");
        return;
      }
      setUser(me.user);
      const [mat, hw] = await Promise.all([
        fetch("/api/materials").then((r) => r.json()),
        fetch("/api/homework").then((r) => r.json()),
      ]);
      setMaterials(mat.materials || []);
      setHomework(hw.homework || []);
      await loadProgress();
      setReady(true);
    })();
  }, [router]);

  async function toggle(id: number) {
    await fetch("/api/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ material_id: id }),
    });
    await loadProgress();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  const completedIds = useMemo(() => new Set(progress?.completedIds || []), [progress]);

  const navItems: { key: SectionKey; icon: string; name: string }[] = [
    { key: "progress", icon: "🏆", name: t.cabinet.sections.progress.name },
    { key: "library", icon: "📚", name: t.cabinet.sections.library.name },
    { key: "reading", icon: "📖", name: t.cabinet.sections.reading.name },
    { key: "listening", icon: "🎧", name: t.cabinet.sections.listening.name },
    { key: "videos", icon: "🎥", name: t.cabinet.sections.videos.name },
    { key: "worksheets", icon: "📝", name: t.cabinet.sections.worksheets.name },
    { key: "speaking", icon: "🎯", name: t.cabinet.sections.speaking.name },
    { key: "homework", icon: "📅", name: t.cabinet.sections.homework.name },
  ];

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-muted">
        <span className="animate-pulse">{t.common.loading}</span>
      </div>
    );
  }

  // category buckets per section
  const sectionConfig: Record<string, { groups: readonly string[]; by: "category" | "level"; note?: string }> = {
    library: { groups: t.cabinet.libraryCats, by: "category" },
    reading: { groups: t.cabinet.readingLevels, by: "level", note: t.cabinet.readingNote },
    listening: { groups: t.cabinet.listeningCats, by: "category" },
    videos: { groups: t.cabinet.videoCats, by: "category" },
    worksheets: { groups: t.cabinet.worksheetCats, by: "category" },
    speaking: { groups: t.cabinet.speakingCats, by: "category" },
  };

  function MaterialSection({ keyName }: { keyName: SectionKey }) {
    const cfg = sectionConfig[keyName];
    const inSection = materials.filter((m) => m.section === keyName);
    return (
      <div className="space-y-8">
        {cfg.note && (
          <p className="rounded-xl bg-brand-50/70 px-4 py-3 text-sm text-ink-soft">💡 {cfg.note}</p>
        )}
        {cfg.groups.map((g) => {
          const items = inSection.filter((m) => (cfg.by === "level" ? m.level : m.category) === g);
          return (
            <div key={g}>
              <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-ink">
                <span className="h-5 w-1 rounded-full bg-brand-500" />
                {g}
                <span className="text-sm font-normal text-ink-muted">({items.length})</span>
              </h3>
              {items.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-5 text-sm text-ink-muted">
                  {t.cabinet.empty}
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((m) => (
                    <CabinetMaterialCard
                      key={m.id}
                      m={m}
                      done={completedIds.has(m.id)}
                      onToggle={toggle}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/30 to-white">
      <WhatsAppButton />
      {/* Top bar */}
      <div className="sticky top-0 z-30 border-b border-slate-100 bg-white/85 backdrop-blur-lg">
        <div className="container-page flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 lg:hidden"
              aria-label="Menu"
            >
              ☰
            </button>
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent text-base shadow-soft">
                🌍
              </span>
              <span className="font-extrabold text-ink">{t.brand}</span>
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-ink-soft sm:inline">
              {t.cabinet.welcome}, <b className="text-ink">{user?.name}</b>
            </span>
            <LanguageSwitcher compact />
            <button onClick={logout} className="btn-ghost px-4 py-2 text-sm">
              {t.nav.logout}
            </button>
          </div>
        </div>
      </div>

      <div className="container-page flex gap-6 py-6">
        {/* Sidebar */}
        <aside
          className={`${
            menuOpen ? "block" : "hidden"
          } fixed inset-x-0 top-16 z-20 border-b border-slate-100 bg-white p-4 lg:static lg:block lg:w-64 lg:shrink-0 lg:border-0 lg:bg-transparent lg:p-0`}
        >
          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  setSection(item.key);
                  setMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition-all ${
                  section === item.key
                    ? "bg-brand-600 text-white shadow-soft"
                    : "text-ink-soft hover:bg-white hover:text-brand-700"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.name}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="min-w-0 flex-1">
          <h1 className="mb-6 flex items-center gap-3 text-2xl font-bold text-ink">
            <span>{navItems.find((n) => n.key === section)?.icon}</span>
            {navItems.find((n) => n.key === section)?.name}
          </h1>

          {section === "progress" && progress && (
            <div className="space-y-8">
              <div className="grid gap-5 sm:grid-cols-3">
                <div className="card text-center">
                  <div className="text-sm text-ink-muted">{t.cabinet.completed}</div>
                  <div className="mt-1 text-3xl font-extrabold text-brand-600">
                    {progress.completed}/{progress.total}
                  </div>
                </div>
                <div className="card text-center">
                  <div className="text-sm text-ink-muted">{t.cabinet.points}</div>
                  <div className="mt-1 text-3xl font-extrabold text-accent">⭐ {progress.points}</div>
                </div>
                <div className="card text-center">
                  <div className="text-sm text-ink-muted">{t.cabinet.overall}</div>
                  <div className="mt-1 text-3xl font-extrabold text-brand-600">{progress.percent}%</div>
                </div>
              </div>

              <div className="card">
                <div className="mb-2 flex justify-between text-sm font-medium text-ink-soft">
                  <span>{t.cabinet.overall}</span>
                  <span>{progress.percent}%</span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent transition-all duration-700"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-lg font-bold text-ink">🏅 {t.cabinet.badges}</h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {progress.badges.map((b) => (
                    <div
                      key={b.id}
                      className={`card flex flex-col items-center gap-1 py-5 text-center transition-all ${
                        b.earned ? "" : "opacity-40 grayscale"
                      }`}
                    >
                      <span className="text-3xl">{b.icon}</span>
                      <span className="text-xs font-semibold text-ink-soft">{b.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === "homework" && (
            <div className="space-y-4">
              {homework.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-sm text-ink-muted">
                  {t.cabinet.noHomework}
                </p>
              ) : (
                homework.map((h) => (
                  <div key={h.id} className="card card-hover">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-bold text-ink">📌 {h.title}</h4>
                      {h.due_date && (
                        <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                          {t.cabinet.due}: {h.due_date}
                        </span>
                      )}
                    </div>
                    {h.description && <p className="mt-2 text-sm text-ink-soft">{h.description}</p>}
                  </div>
                ))
              )}
            </div>
          )}

          {section !== "progress" && section !== "homework" && (
            <MaterialSection keyName={section} />
          )}
        </main>
      </div>
    </div>
  );
}
