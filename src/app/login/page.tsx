"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useI18n } from "../providers";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function LoginPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(false);
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    setLoading(false);
    if (!res.ok) {
      setError(true);
      return;
    }
    const data = await res.json();
    router.push(data.user.role === "admin" ? "/admin" : "/cabinet");
    router.refresh();
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
      <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-accent-soft/30 blur-3xl" />

      <div className="absolute right-5 top-5">
        <LanguageSwitcher />
      </div>

      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent text-xl shadow-soft">
            🌍
          </span>
          <span className="text-lg font-extrabold text-ink">{t.brand}</span>
        </Link>

        <div className="card rounded-[2rem] p-8 shadow-glow">
          <div className="mb-6 text-center">
            <span className="text-4xl">🔒</span>
            <h1 className="mt-3 text-2xl font-bold text-ink">{t.auth.loginTitle}</h1>
            <p className="mt-2 text-sm text-ink-soft">{t.auth.loginSubtitle}</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="field-label">{t.auth.username}</label>
              <input
                className="field"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="field-label">{t.auth.password}</label>
              <input
                className="field"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {t.auth.invalid}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? t.auth.signingIn : t.auth.signIn}
            </button>
          </form>

          <p className="mt-5 rounded-xl bg-brand-50/70 px-4 py-3 text-center text-xs text-ink-soft">
            {t.auth.demoHint}
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-ink-muted">
          <Link href="/" className="hover:text-brand-700">
            ← {t.common.back}
          </Link>
        </p>
      </div>
    </main>
  );
}
