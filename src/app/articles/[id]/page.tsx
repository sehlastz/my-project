"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useI18n } from "../../providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";

type Article = {
  id: number;
  title: string;
  category: string | null;
  content: string;
  created_at: string;
};

export default function ArticleDetailPage() {
  const { t } = useI18n();
  const params = useParams();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/articles/${params.id}`)
      .then((r) => (r.ok ? r.json() : { article: null }))
      .then((d) => setArticle(d.article))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <>
      <Navbar />
      <main className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <Link href="/articles" className="text-sm text-ink-muted hover:text-brand-700">
            ← {t.articles.back}
          </Link>

          {loading ? (
            <p className="mt-10 animate-pulse text-ink-muted">{t.common.loading}</p>
          ) : !article ? (
            <p className="mt-10 rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center text-ink-muted">
              {t.articles.empty}
            </p>
          ) : (
            <article className="mt-6">
              {article.category && (
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                  {article.category}
                </span>
              )}
              <h1 className="mt-4 text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
                {article.title}
              </h1>
              <p className="mt-3 text-sm text-ink-muted">
                📅 {article.created_at?.slice(0, 10)}
              </p>
              <div className="mt-8 whitespace-pre-wrap text-lg leading-relaxed text-ink-soft">
                {article.content}
              </div>
            </article>
          )}
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
