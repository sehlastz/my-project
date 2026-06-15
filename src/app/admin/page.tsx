"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useI18n } from "../providers";
import LanguageSwitcher from "@/components/LanguageSwitcher";

type Tab =
  | "materials"
  | "students"
  | "groups"
  | "homework"
  | "reservations"
  | "schedule"
  | "prices"
  | "articles";

const SECTIONS = ["library", "reading", "listening", "videos", "worksheets", "speaking"];

const PRICE_FIELDS = [
  { key: "price_group", icon: "📚" },
  { key: "price_individual", icon: "👤" },
  { key: "price_russian_group", icon: "🇷🇺" },
  { key: "price_russian_individual", icon: "🇷🇺" },
] as const;

export default function AdminPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("materials");
  const [data, setData] = useState<Record<string, any[]>>({
    materials: [],
    students: [],
    groups: [],
    homework: [],
    reservations: [],
    schedule: [],
    articles: [],
  });
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const [materials, students, groups, homework, reservations, schedule, articles, pricing] =
      await Promise.all([
        fetch("/api/materials").then((r) => r.json()),
        fetch("/api/students").then((r) => r.json()),
        fetch("/api/groups").then((r) => r.json()),
        fetch("/api/homework").then((r) => r.json()),
        fetch("/api/reservations").then((r) => r.json()),
        fetch("/api/schedule").then((r) => r.json()),
        fetch("/api/articles").then((r) => r.json()),
        fetch("/api/pricing").then((r) => r.json()),
      ]);
    setData({
      materials: materials.materials || [],
      students: students.students || [],
      groups: groups.groups || [],
      homework: homework.homework || [],
      reservations: reservations.reservations || [],
      schedule: schedule.schedule || [],
      articles: articles.articles || [],
    });
    setPrices(pricing.prices || {});
  }

  useEffect(() => {
    (async () => {
      const me = await fetch("/api/auth/me").then((r) => r.json());
      if (!me.user || me.user.role !== "admin") {
        router.replace("/login");
        return;
      }
      await refresh();
      setReady(true);
    })();
  }, [router]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  // ---- form submit helpers ----
  async function addMaterial(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/materials", { method: "POST", body: fd });
    setBusy(false);
    if (res.ok) {
      e.currentTarget.reset();
      refresh();
    }
  }

  async function postJson(url: string, body: object, form?: HTMLFormElement) {
    setBusy(true);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusy(false);
    if (res.ok) {
      form?.reset();
      refresh();
    }
    return res;
  }

  async function deleteMaterial(id: number) {
    await fetch(`/api/materials/${id}`, { method: "DELETE" });
    refresh();
  }

  async function deleteArticle(id: number) {
    await fetch(`/api/articles/${id}`, { method: "DELETE" });
    refresh();
  }

  async function savePrices(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body: Record<string, string> = {};
    for (const f of PRICE_FIELDS) body[f.key] = String(fd.get(f.key) || "");
    await postJson("/api/pricing", body);
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-muted">
        <span className="animate-pulse">{t.common.loading}</span>
      </div>
    );
  }

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "materials", label: t.admin.tabs.materials, icon: "📚" },
    { key: "students", label: t.admin.tabs.students, icon: "👥" },
    { key: "groups", label: t.admin.tabs.groups, icon: "🗂️" },
    { key: "homework", label: t.admin.tabs.homework, icon: "📅" },
    { key: "reservations", label: t.admin.tabs.reservations, icon: "🎓" },
    { key: "schedule", label: t.admin.tabs.schedule, icon: "🗓️" },
    { key: "prices", label: t.admin.tabs.prices, icon: "💰" },
    { key: "articles", label: t.admin.tabs.articles, icon: "📰" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/30 to-white">
      <div className="sticky top-0 z-30 border-b border-slate-100 bg-white/85 backdrop-blur-lg">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent text-base shadow-soft">
              👨‍🏫
            </span>
            <span className="font-extrabold text-ink">{t.admin.title}</span>
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSwitcher compact />
            <button onClick={logout} className="btn-ghost px-4 py-2 text-sm">
              {t.nav.logout}
            </button>
          </div>
        </div>
      </div>

      <div className="container-page py-8">
        <p className="text-ink-soft">{t.admin.subtitle}</p>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map((tb) => (
            <button
              key={tb.key}
              onClick={() => setTab(tb.key)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                tab === tb.key
                  ? "bg-brand-600 text-white shadow-soft"
                  : "border border-slate-200 bg-white text-ink-soft hover:border-brand-300"
              }`}
            >
              <span>{tb.icon}</span>
              {tb.label}
              {data[tb.key] && (
                <span className="rounded-full bg-black/10 px-2 text-xs">
                  {data[tb.key].length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {/* MATERIALS */}
          {tab === "materials" && (
            <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
              <form onSubmit={addMaterial} className="card h-fit space-y-4">
                <h3 className="text-lg font-bold text-ink">➕ {t.admin.addMaterial}</h3>
                <div>
                  <label className="field-label">{t.admin.materialSection}</label>
                  <select name="section" className="field" required defaultValue="library">
                    {SECTIONS.map((s) => (
                      <option key={s} value={s}>
                        {t.cabinet.sections[s as keyof typeof t.cabinet.sections].icon}{" "}
                        {t.cabinet.sections[s as keyof typeof t.cabinet.sections].name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label">{t.admin.materialTitle}</label>
                  <input name="title" className="field" required />
                </div>
                <div>
                  <label className="field-label">{t.admin.materialCategory} / {t.common.level}</label>
                  <input name="category" className="field" placeholder="IELTS / Grammar / Beginner..." />
                </div>
                <input type="hidden" name="level" value="" />
                <div>
                  <label className="field-label">{t.admin.materialDesc}</label>
                  <textarea name="description" className="field" rows={2} />
                </div>
                <div>
                  <label className="field-label">{t.admin.materialFile}</label>
                  <input name="file" type="file" className="field" />
                </div>
                <div>
                  <label className="field-label">{t.admin.materialLink}</label>
                  <input name="link" className="field" placeholder="https://youtube.com/..." />
                </div>
                <button disabled={busy} className="btn-primary w-full">
                  {busy ? t.admin.saving : t.admin.save}
                </button>
              </form>

              <div className="space-y-3">
                {data.materials.map((m) => (
                  <div key={m.id} className="card flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-ink">{m.title}</div>
                      <div className="text-xs text-ink-muted">
                        {m.section} · {m.category || m.level || "—"}
                        {m.file_name ? ` · 📎 ${m.file_name}` : m.link ? " · 🔗 link" : ""}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteMaterial(m.id)}
                      className="shrink-0 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      {t.admin.delete}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STUDENTS */}
          {tab === "students" && (
            <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const fd = new FormData(f);
                  postJson(
                    "/api/students",
                    {
                      name: fd.get("name"),
                      username: fd.get("username"),
                      password: fd.get("password"),
                      group_id: fd.get("group_id") || null,
                    },
                    f
                  );
                }}
                className="card h-fit space-y-4"
              >
                <h3 className="text-lg font-bold text-ink">➕ {t.admin.addStudent}</h3>
                <div>
                  <label className="field-label">{t.admin.studentName}</label>
                  <input name="name" className="field" required />
                </div>
                <div>
                  <label className="field-label">{t.admin.studentUsername}</label>
                  <input name="username" className="field" required />
                </div>
                <div>
                  <label className="field-label">{t.admin.studentPassword}</label>
                  <input name="password" className="field" required />
                </div>
                <div>
                  <label className="field-label">{t.admin.studentGroup}</label>
                  <select name="group_id" className="field">
                    <option value="">—</option>
                    {data.groups.map((g) => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                </div>
                <button disabled={busy} className="btn-primary w-full">
                  {t.admin.createStudent}
                </button>
              </form>

              <div className="space-y-3">
                {data.students.map((s) => (
                  <div key={s.id} className="card flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-ink">{s.name}</div>
                      <div className="text-xs text-ink-muted">
                        @{s.username} · {s.group_name || "—"}
                      </div>
                    </div>
                    <div className="text-right text-xs text-ink-soft">
                      <div>⭐ {s.points} {t.cabinet.points.toLowerCase()}</div>
                      <div>✅ {s.completed}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GROUPS */}
          {tab === "groups" && (
            <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const fd = new FormData(f);
                  postJson("/api/groups", { name: fd.get("name") }, f);
                }}
                className="card h-fit space-y-4"
              >
                <h3 className="text-lg font-bold text-ink">➕ {t.admin.addGroup}</h3>
                <div>
                  <label className="field-label">{t.admin.groupName}</label>
                  <input name="name" className="field" required />
                </div>
                <button disabled={busy} className="btn-primary w-full">
                  {t.admin.save}
                </button>
              </form>
              <div className="grid gap-3 sm:grid-cols-2">
                {data.groups.map((g) => (
                  <div key={g.id} className="card">
                    <div className="font-semibold text-ink">🗂️ {g.name}</div>
                    <div className="text-xs text-ink-muted">{g.members} 👤</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* HOMEWORK */}
          {tab === "homework" && (
            <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const fd = new FormData(f);
                  const target = String(fd.get("target") || "all");
                  const [target_type, target_id] = target.includes(":")
                    ? target.split(":")
                    : [target, null];
                  postJson(
                    "/api/homework",
                    {
                      title: fd.get("title"),
                      description: fd.get("description"),
                      target_type,
                      target_id,
                      due_date: fd.get("due_date"),
                    },
                    f
                  );
                }}
                className="card h-fit space-y-4"
              >
                <h3 className="text-lg font-bold text-ink">➕ {t.admin.assignHomework}</h3>
                <div>
                  <label className="field-label">{t.admin.hwTitle}</label>
                  <input name="title" className="field" required />
                </div>
                <div>
                  <label className="field-label">{t.admin.hwDesc}</label>
                  <textarea name="description" className="field" rows={2} />
                </div>
                <div>
                  <label className="field-label">{t.admin.hwTarget}</label>
                  <select name="target" className="field">
                    <option value="all">{t.common.all}</option>
                    {data.groups.map((g) => (
                      <option key={`g${g.id}`} value={`group:${g.id}`}>🗂️ {g.name}</option>
                    ))}
                    {data.students.map((s) => (
                      <option key={`s${s.id}`} value={`student:${s.id}`}>👤 {s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label">{t.admin.hwDue}</label>
                  <input name="due_date" type="date" className="field" />
                </div>
                <button disabled={busy} className="btn-primary w-full">
                  {t.admin.assign}
                </button>
              </form>
              <div className="space-y-3">
                {data.homework.map((h) => (
                  <div key={h.id} className="card">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-semibold text-ink">📌 {h.title}</div>
                      <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                        {h.target_type}
                        {h.due_date ? ` · ${h.due_date}` : ""}
                      </span>
                    </div>
                    {h.description && <p className="mt-1 text-sm text-ink-soft">{h.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* RESERVATIONS */}
          {tab === "reservations" && (
            <div>
              <h3 className="mb-4 text-lg font-bold text-ink">🎓 {t.admin.reservationsTitle}</h3>
              {data.reservations.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-sm text-ink-muted">
                  {t.admin.noReservations}
                </p>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-brand-50/60 text-xs uppercase text-ink-soft">
                      <tr>
                        <th className="px-4 py-3">👤</th>
                        <th className="px-4 py-3">📞</th>
                        <th className="px-4 py-3">📧</th>
                        <th className="px-4 py-3">📊</th>
                        <th className="px-4 py-3">📅</th>
                        <th className="px-4 py-3">💳</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.reservations.map((r) => (
                        <tr key={r.id} className="border-t border-slate-100">
                          <td className="px-4 py-3 font-medium text-ink">{r.full_name}</td>
                          <td className="px-4 py-3 text-ink-soft">{r.phone}</td>
                          <td className="px-4 py-3 text-ink-soft">{r.email}</td>
                          <td className="px-4 py-3 text-ink-soft">{r.level || "—"}</td>
                          <td className="px-4 py-3 text-ink-soft">
                            {r.day || "—"} {r.time || ""}
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                              {r.paid ? "✅ 1 AZN" : "⏳"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* SCHEDULE */}
          {tab === "schedule" && (
            <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const fd = new FormData(f);
                  postJson(
                    "/api/schedule",
                    {
                      title: fd.get("title"),
                      day: fd.get("day"),
                      time: fd.get("time"),
                      type: fd.get("type"),
                    },
                    f
                  );
                }}
                className="card h-fit space-y-4"
              >
                <h3 className="text-lg font-bold text-ink">➕ {t.admin.addSchedule}</h3>
                <input name="title" className="field" placeholder={t.admin.materialTitle} required />
                <input name="day" className="field" placeholder="Bazar ertəsi / Çərşənbə" />
                <input name="time" type="time" className="field" />
                <select name="type" className="field">
                  <option value="group">📚 Group</option>
                  <option value="individual">👤 Individual</option>
                  <option value="russian">🇷🇺 Russian</option>
                </select>
                <button disabled={busy} className="btn-primary w-full">
                  {t.admin.save}
                </button>
              </form>
              <div className="space-y-3">
                {data.schedule.map((s) => (
                  <div key={s.id} className="card flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-ink">🗓️ {s.title}</div>
                      <div className="text-xs text-ink-muted">{s.day} · {s.time} · {s.type}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PRICES */}
          {tab === "prices" && (
            <div className="max-w-2xl">
              <form onSubmit={savePrices} className="card space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-ink">💰 {t.admin.pricesTitle}</h3>
                  <p className="mt-1 text-sm text-ink-muted">{t.admin.pricesNote}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {PRICE_FIELDS.map((f) => (
                    <div key={f.key}>
                      <label className="field-label">
                        {f.icon}{" "}
                        {t.courses.items.find((c) => c.key === f.key)?.name || f.key}
                      </label>
                      <div className="relative">
                        <input
                          name={f.key}
                          type="number"
                          min={0}
                          defaultValue={prices[f.key] ?? ""}
                          className="field pr-14"
                          required
                        />
                        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-ink-muted">
                          AZN
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <button disabled={busy} className="btn-primary w-full sm:w-auto">
                  {busy ? t.admin.saving : t.admin.save}
                </button>
              </form>
            </div>
          )}

          {/* ARTICLES (public) */}
          {tab === "articles" && (
            <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const fd = new FormData(f);
                  postJson(
                    "/api/articles",
                    {
                      title: fd.get("title"),
                      category: fd.get("category"),
                      excerpt: fd.get("excerpt"),
                      content: fd.get("content"),
                    },
                    f
                  );
                }}
                className="card h-fit space-y-4"
              >
                <h3 className="text-lg font-bold text-ink">📰 {t.admin.articlesTitle}</h3>
                <div>
                  <label className="field-label">{t.admin.articleTitle}</label>
                  <input name="title" className="field" required />
                </div>
                <div>
                  <label className="field-label">{t.admin.articleCategory}</label>
                  <input name="category" className="field" list="article-cats" />
                  <datalist id="article-cats">
                    <option value="Qaydalar" />
                    <option value="Sözlər arasında fərq" />
                    <option value="Dil öyrənmə məsləhətləri" />
                    <option value="Qrammatika" />
                    <option value="Vocabulary" />
                  </datalist>
                </div>
                <div>
                  <label className="field-label">{t.admin.articleExcerpt}</label>
                  <textarea name="excerpt" className="field" rows={2} />
                </div>
                <div>
                  <label className="field-label">{t.admin.articleContent}</label>
                  <textarea name="content" className="field" rows={8} required />
                </div>
                <button disabled={busy} className="btn-primary w-full">
                  {busy ? t.admin.saving : t.admin.publish}
                </button>
              </form>

              <div className="space-y-3">
                {data.articles.map((a) => (
                  <div key={a.id} className="card flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-ink">📰 {a.title}</div>
                      <div className="text-xs text-ink-muted">
                        {a.category || "—"} · {a.created_at?.slice(0, 10)}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <a
                        href={`/articles/${a.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ink-soft hover:border-brand-300"
                      >
                        {t.cabinet.open}
                      </a>
                      <button
                        onClick={() => deleteArticle(a.id)}
                        className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        {t.admin.delete}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
