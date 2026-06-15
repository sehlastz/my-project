"use client";

import Link from "next/link";
import { useI18n } from "@/app/providers";
import { site, whatsappLink } from "@/lib/site";
import { InstagramIcon, TikTokIcon, YouTubeIcon, WhatsAppIcon } from "./Icons";

export default function Footer() {
  const { t, locale } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-10 border-t border-slate-100 bg-gradient-to-b from-white to-brand-50/40">
      <div className="container-page py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent text-lg shadow-soft">
                🌍
              </span>
              <span className="text-base font-extrabold text-ink">{t.brand}</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">
              {t.footer.about}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-ink">
              {t.footer.quickLinks}
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
              <li><a href="/#courses" className="hover:text-brand-700">{t.nav.courses}</a></li>
              <li><a href="/#trial" className="hover:text-brand-700">{t.nav.trial}</a></li>
              <li><a href="/#why" className="hover:text-brand-700">{t.nav.why}</a></li>
              <li><Link href="/login" className="hover:text-brand-700">{t.nav.cabinet}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-ink">
              {t.footer.contact}
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
              <li>📧 {site.email}</li>
              <li>📞 {site.phoneDisplay}</li>
              <li>
                <a
                  href={whatsappLink(
                    locale === "ru" ? site.whatsappMessageRu : site.whatsappMessageAz
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-brand-700 hover:text-brand-800"
                >
                  <WhatsAppIcon className="h-4 w-4" /> {t.footer.whatsapp}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-ink">
              {t.footer.follow}
            </h4>
            <div className="mt-4 flex gap-3">
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink-soft shadow-card transition-all hover:-translate-y-1 hover:text-[#E1306C]"
              >
                <InstagramIcon />
              </a>
              <a
                href={site.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink-soft shadow-card transition-all hover:-translate-y-1 hover:text-ink"
              >
                <TikTokIcon />
              </a>
              <a
                href={site.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink-soft shadow-card transition-all hover:-translate-y-1 hover:text-[#FF0000]"
              >
                <YouTubeIcon />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-100 pt-6 text-center text-sm text-ink-muted">
          © {year} {t.brand}. {t.footer.rights}
        </div>
      </div>
    </footer>
  );
}
