"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "./providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import ScrollReveal from "@/components/ScrollReveal";

type ArticleListItem = {
  id: number;
  title: string;
  category: string | null;
  excerpt: string | null;
};

export default function HomePage() {
  const { t } = useI18n();
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [articles, setArticles] = useState<ArticleListItem[]>([]);

  useEffect(() => {
    fetch("/api/pricing")
      .then((r) => r.json())
      .then((d) => setPrices(d.prices || {}))
      .catch(() => {});
    fetch("/api/articles")
      .then((r) => r.json())
      .then((d) => setArticles((d.articles || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  const priceFor = (key?: string, fallback?: string) =>
    key && prices[key] ? `${prices[key]} AZN` : fallback || "";

  return (
    <>
      <Navbar />
      <main>
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" />
          <div className="pointer-events-none absolute -left-20 top-40 h-72 w-72 rounded-full bg-accent-soft/30 blur-3xl" />
          <div className="container-page grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2">
            <ScrollReveal>
              <span className="eyebrow">🎓 {t.hero.badge}</span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                {t.hero.title}
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
                {t.hero.subtitle}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#trial" className="btn-primary">
                  🎓 {t.hero.ctaPrimary}
                </a>
                <a href="#courses" className="btn-ghost">
                  {t.hero.ctaSecondary}
                </a>
              </div>
              <div className="mt-10 flex flex-wrap gap-8">
                {t.hero.stats.map((s) => (
                  <div key={s.label}>
                    <div className="text-3xl font-extrabold text-brand-600">{s.value}</div>
                    <div className="text-sm text-ink-muted">{s.label}</div>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal delay={120}>
              <div className="relative mx-auto max-w-md">
                <div className="absolute inset-0 -z-10 animate-spin-slow rounded-[2.5rem] bg-gradient-to-tr from-brand-100 via-white to-accent-soft/30 blur-xl" />
                <div className="card rounded-[2.5rem] p-8 shadow-glow">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { icon: "📚", label: "Library", color: "from-brand-50 to-brand-100" },
                      { icon: "🌍", label: "Global", color: "from-blue-50 to-blue-100" },
                      { icon: "🎧", label: "Listening", color: "from-teal-50 to-teal-100" },
                      { icon: "🗣️", label: "Speaking", color: "from-cyan-50 to-cyan-100" },
                    ].map((c, i) => (
                      <div
                        key={c.label}
                        className={`flex flex-col items-center gap-2 rounded-2xl bg-gradient-to-br ${c.color} p-6 ${
                          i % 2 === 0 ? "animate-float" : ""
                        }`}
                        style={{ animationDelay: `${i * 0.4}s` }}
                      >
                        <span className="text-4xl">{c.icon}</span>
                        <span className="text-xs font-semibold text-ink-soft">{c.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between rounded-2xl bg-ink px-5 py-4 text-white">
                    <div>
                      <div className="text-xs text-white/70">✍️ Writing · 📖 Reading</div>
                      <div className="text-sm font-semibold">4 skills · 1 goal</div>
                    </div>
                    <span className="text-2xl">🏆</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* COURSES */}
        <section id="courses" className="section">
          <div className="container-page">
            <ScrollReveal className="text-center">
              <span className="eyebrow">📚 {t.nav.courses}</span>
              <h2 className="h-section mt-4">{t.courses.title}</h2>
              <p className="mx-auto mt-3 max-w-2xl text-ink-soft">{t.courses.subtitle}</p>
            </ScrollReveal>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {t.courses.items.map((c, i) => (
                <ScrollReveal key={c.name} delay={i * 90}>
                  <div
                    className={`card card-hover relative flex h-full flex-col ${
                      c.highlight ? "ring-2 ring-brand-400" : ""
                    }`}
                  >
                    {c.tag && (
                      <span
                        className={`absolute -top-3 left-6 rounded-full px-3 py-1 text-[11px] font-bold ${
                          c.highlight ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700"
                        }`}
                      >
                        {c.tag}
                      </span>
                    )}
                    <div className="text-4xl">{c.icon}</div>
                    <h3 className="mt-3 text-lg font-bold text-ink">{c.name}</h3>
                    <div className="mt-4 space-y-1.5 text-sm text-ink-soft">
                      <div className="font-semibold text-ink">{t.courses.scheduleLabel}</div>
                      {c.schedule.map((s) => (
                        <div key={s} className="flex items-center gap-2">
                          <span className="text-brand-500">•</span> {s}
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 rounded-xl bg-brand-50/60 px-3 py-2 text-xs text-ink-soft">
                      💻 {t.courses.interactiveNote}
                    </p>
                    <div className="mt-auto pt-5">
                      <div className="flex items-end gap-1">
                        <span className="text-2xl font-extrabold text-brand-600">
                          {priceFor(c.key, c.price)}
                        </span>
                        <span className="pb-1 text-sm text-ink-muted">{t.courses.perMonth}</span>
                      </div>
                      <a href="#trial" className="btn-primary mt-4 w-full">
                        {t.courses.enroll}
                      </a>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* TRIAL */}
        <section id="trial" className="section">
          <div className="container-page">
            <ScrollReveal>
              <div className="overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-600 to-accent p-8 text-white shadow-glow sm:p-12">
                <div className="grid items-center gap-10 lg:grid-cols-2">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
                      {t.trial.icon} {t.trial.title}
                    </span>
                    <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">{t.trial.lead}</h2>
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-5xl font-extrabold">{t.trial.price}</span>
                    </div>
                    <p className="mt-6 rounded-2xl bg-white/10 p-5 text-sm leading-relaxed text-white/90 backdrop-blur">
                      ⚠️ {t.trial.note}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-white/80">
                      📩 {t.trial.flow}
                    </p>
                    <Link
                      href="/reserve"
                      className="btn mt-7 bg-white text-brand-700 hover:-translate-y-0.5 hover:bg-brand-50"
                    >
                      {t.trial.cta} →
                    </Link>
                  </div>
                  <div className="rounded-3xl bg-white/10 p-6 backdrop-blur">
                    <div className="space-y-3">
                      {[t.reserve.fullName, t.reserve.phone, t.reserve.email, t.reserve.level, `${t.reserve.day} · ${t.reserve.time}`].map(
                        (label, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3"
                          >
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-sm">
                              {["👤", "📞", "📧", "📊", "📅"][i]}
                            </span>
                            <span className="text-sm font-medium text-white/90">{label}</span>
                          </div>
                        )
                      )}
                      <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-brand-700">
                        <span className="text-sm font-bold">{t.reserve.payNote}</span>
                        <span className="text-lg">💳</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* WHY */}
        <section id="why" className="section bg-gradient-to-b from-white to-brand-50/30">
          <div className="container-page">
            <ScrollReveal className="text-center">
              <span className="eyebrow">{t.why.icon} {t.nav.why}</span>
              <h2 className="h-section mt-4">{t.why.title}</h2>
              <p className="mx-auto mt-3 max-w-2xl text-ink-soft">{t.why.subtitle}</p>
            </ScrollReveal>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {t.why.items.map((item, i) => (
                <ScrollReveal key={item.text} delay={i * 70}>
                  <div className="card card-hover flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-2xl">
                      {item.icon}
                    </span>
                    <span className="font-semibold text-ink">{item.text}</span>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills" className="section">
          <div className="container-page">
            <ScrollReveal className="text-center">
              <span className="eyebrow">{t.skills.icon} {t.nav.skills}</span>
              <h2 className="h-section mt-4">{t.skills.title}</h2>
              <p className="mx-auto mt-3 max-w-2xl text-ink-soft">{t.skills.subtitle}</p>
            </ScrollReveal>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {t.skills.items.map((s, i) => (
                <ScrollReveal key={s.name} delay={i * 90}>
                  <div className="card card-hover group text-center">
                    <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                      <span className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-100 to-accent-soft/40 transition-transform duration-500 group-hover:scale-110" />
                      <span className="absolute inset-0 animate-spin-slow rounded-full border-2 border-dashed border-brand-200" />
                      <span className="relative text-4xl">{s.icon}</span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-ink">{s.name}</h3>
                    <p className="mt-2 text-sm text-ink-soft">{s.desc}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ARTICLES (public) */}
        <section id="articles" className="section bg-gradient-to-b from-white to-brand-50/30">
          <div className="container-page">
            <ScrollReveal className="text-center">
              <span className="eyebrow">{t.articles.icon} {t.nav.articles}</span>
              <h2 className="h-section mt-4">{t.articles.title}</h2>
              <p className="mx-auto mt-3 max-w-2xl text-ink-soft">{t.articles.subtitle}</p>
            </ScrollReveal>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {articles.length === 0 ? (
                <p className="col-span-full rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-ink-muted">
                  {t.articles.empty}
                </p>
              ) : (
                articles.map((a, i) => (
                  <ScrollReveal key={a.id} delay={i * 90}>
                    <Link href={`/articles/${a.id}`} className="card card-hover flex h-full flex-col">
                      {a.category && (
                        <span className="mb-3 w-fit rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                          {a.category}
                        </span>
                      )}
                      <h3 className="text-lg font-bold leading-snug text-ink">{a.title}</h3>
                      {a.excerpt && (
                        <p className="mt-2 line-clamp-3 text-sm text-ink-soft">{a.excerpt}</p>
                      )}
                      <span className="mt-auto pt-4 text-sm font-semibold text-brand-600">
                        {t.articles.readMore} →
                      </span>
                    </Link>
                  </ScrollReveal>
                ))
              )}
            </div>

            <div className="mt-10 text-center">
              <Link href="/articles" className="btn-ghost">
                {t.articles.viewAll} →
              </Link>
            </div>
          </div>
        </section>

        {/* CABINET PROMO */}
        <section className="section">
          <div className="container-page">
            <ScrollReveal>
              <div className="card grid items-center gap-10 rounded-[2.5rem] p-8 sm:p-12 lg:grid-cols-2">
                <div>
                  <span className="eyebrow">{t.cabinetPromo.icon} {t.nav.cabinet}</span>
                  <h2 className="h-section mt-4">{t.cabinetPromo.title}</h2>
                  <p className="mt-4 leading-relaxed text-ink-soft">{t.cabinetPromo.body}</p>
                  <Link href="/login" className="btn-primary mt-7">
                    🔒 {t.cabinetPromo.cta}
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {t.cabinetPromo.features.map((f, i) => (
                    <div
                      key={f}
                      className="rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-brand-50/50 px-4 py-4 text-sm font-semibold text-ink-soft transition-all hover:-translate-y-1 hover:shadow-card"
                      style={{ animationDelay: `${i * 0.1}s` }}
                    >
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
