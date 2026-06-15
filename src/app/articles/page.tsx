"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useI18n } from "../providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import ScrollReveal from "@/components/ScrollReveal";

type Article = {
  id: number;
  title: string;
  category: string | null;
  excerpt: string | null;
  created_at: string;
};

export default function ArticlesPage() {
  const { t } = useI18n();
  const [articles, setArticles] = useState<Article[]>([]);
  const [cat, setCat] = useState<string>("__all");

  useEffect(() => {
    fetch("/api/articles")
      .then((r) => r.json())
      .then((d) => setArticles(d.articles || []))
      .catch(() => {});
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(articles.map((a) => a.category).filter(Boolean))) as string[],
    [articles]
  );
  const filtered = cat === "__all" ? articles : articles.filter((a) => a.category === cat);

  return (
    <>
      <Navbar />
      <main className="container-page py-12 sm:py-16">
        <ScrollReveal className="text-center">
          <span className="eyebrow">{t.articles.icon} {t.articles.publicBadge}</span>
          <h1 className="h-section mt-4">{t.articles.title}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-ink-soft">{t.articles.subtitle}</p>
        </ScrollReveal>

        {categories.length > 0 && (
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setCat("__all")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                cat === "__all"
                  ? "bg-brand-600 text-white shadow-soft"
                  : "border border-slate-200 bg-white text-ink-soft hover:border-brand-300"
              }`}
            >
              {t.articles.all}
            </button>
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  cat === c
                    ? "bg-brand-600 text-white shadow-soft"
                    : "border border-slate-200 bg-white text-ink-soft hover:border-brand-300"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length === 0 ? (
            <p className="col-span-full rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-ink-muted">
              {t.articles.empty}
            </p>
          ) : (
            filtered.map((a, i) => (
              <ScrollReveal key={a.id} delay={i * 60}>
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
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
