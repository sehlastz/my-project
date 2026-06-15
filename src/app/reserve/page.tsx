"use client";

import { useState } from "react";
import Link from "next/link";
import { useI18n } from "../providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";

const empty = { full_name: "", phone: "", email: "", level: "", day: "", time: "" };

export default function ReservePage() {
  const { t } = useI18n();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // Simulate a short payment processing delay (stub for the 1 AZN charge).
    await new Promise((r) => setTimeout(r, 1100));
    const res = await fetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) setDone(true);
  }

  return (
    <>
      <Navbar />
      <main className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <Link href="/" className="text-sm text-ink-muted hover:text-brand-700">
            ← {t.common.back}
          </Link>

          {done ? (
            <div className="card mt-6 rounded-[2rem] p-10 text-center shadow-glow">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-4xl">
                🎉
              </div>
              <h1 className="mt-5 text-2xl font-bold text-ink">{t.reserve.successTitle}</h1>
              <p className="mx-auto mt-3 max-w-md text-ink-soft">{t.reserve.successBody}</p>
              <div className="mt-6 flex justify-center gap-3">
                <button onClick={() => { setForm(empty); setDone(false); }} className="btn-ghost">
                  {t.reserve.again}
                </button>
                <Link href="/" className="btn-primary">
                  {t.nav.home}
                </Link>
              </div>
            </div>
          ) : (
            <div className="card mt-6 rounded-[2rem] p-8 shadow-glow sm:p-10">
              <span className="eyebrow">🎓 {t.trial.title}</span>
              <h1 className="mt-4 text-3xl font-bold text-ink">{t.reserve.title}</h1>
              <p className="mt-2 text-ink-soft">{t.reserve.subtitle}</p>

              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-800">
                ⚠️ {t.trial.note}
              </div>

              <form onSubmit={submit} className="mt-7 space-y-5">
                <div>
                  <label className="field-label">👤 {t.reserve.fullName}</label>
                  <input className="field" value={form.full_name} onChange={set("full_name")} required />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="field-label">📞 {t.reserve.phone}</label>
                    <input className="field" type="tel" value={form.phone} onChange={set("phone")} required />
                  </div>
                  <div>
                    <label className="field-label">📧 {t.reserve.email}</label>
                    <input className="field" type="email" value={form.email} onChange={set("email")} required />
                  </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label className="field-label">📊 {t.reserve.level}</label>
                    <select className="field" value={form.level} onChange={set("level")} required>
                      <option value="">—</option>
                      {t.reserve.levels.map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">📅 {t.reserve.day}</label>
                    <input className="field" type="date" value={form.day} onChange={set("day")} required />
                  </div>
                  <div>
                    <label className="field-label">⏰ {t.reserve.time}</label>
                    <input className="field" type="time" value={form.time} onChange={set("time")} required />
                  </div>
                </div>

                <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-brand-50/70 p-5 sm:flex-row">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">💳</span>
                    <div>
                      <div className="font-bold text-ink">{t.reserve.payNote}</div>
                      <div className="text-xs text-ink-muted">{t.trial.lead}</div>
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="btn-primary w-full sm:w-auto">
                    {loading ? t.reserve.paying : `💳 ${t.reserve.pay}`}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
