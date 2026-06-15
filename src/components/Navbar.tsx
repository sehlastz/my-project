"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/app/providers";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Navbar() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "/#courses", label: t.nav.courses },
    { href: "/#trial", label: t.nav.trial },
    { href: "/#why", label: t.nav.why },
    { href: "/#skills", label: t.nav.skills },
    { href: "/articles", label: t.nav.articles },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-slate-100 bg-white/85 shadow-sm backdrop-blur-lg"
          : "bg-transparent"
      }`}
    >
      <nav className="container-page flex h-16 items-center justify-between sm:h-20">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent text-lg shadow-soft">
            🌍
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-extrabold tracking-tight text-ink">
              {t.brand}
            </span>
            <span className="text-[11px] font-medium text-ink-muted">{t.tagline}</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-700"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <Link href="/login" className="btn-ghost hidden sm:inline-flex">
            🔒 {t.nav.login}
          </Link>
          <a href="/#trial" className="btn-primary hidden md:inline-flex">
            {t.nav.trial}
          </a>

          <button
            onClick={() => setOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 lg:hidden"
            aria-label="Menu"
          >
            <div className="space-y-1.5">
              <span
                className={`block h-0.5 w-5 bg-ink transition-all ${open ? "translate-y-2 rotate-45" : ""}`}
              />
              <span className={`block h-0.5 w-5 bg-ink transition-all ${open ? "opacity-0" : ""}`} />
              <span
                className={`block h-0.5 w-5 bg-ink transition-all ${open ? "-translate-y-2 -rotate-45" : ""}`}
              />
            </div>
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-slate-100 bg-white/95 backdrop-blur lg:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-ink-soft hover:bg-brand-50"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex items-center justify-between gap-3">
              <LanguageSwitcher />
              <Link href="/login" onClick={() => setOpen(false)} className="btn-ghost flex-1">
                🔒 {t.nav.login}
              </Link>
            </div>
            <a href="/#trial" onClick={() => setOpen(false)} className="btn-primary mt-2">
              {t.nav.trial}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
