"use client";

import { useI18n } from "@/app/providers";
import { whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";

export default function WhatsAppButton() {
  const { t, locale } = useI18n();
  const link = whatsappLink(
    locale === "ru"
      ? "Здравствуйте! Хочу узнать о курсах."
      : "Salam! Kurslar haqqında məlumat almaq istəyirəm."
  );

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.footer.whatsapp}
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full bg-[#25D366] py-3 pl-3 pr-4 text-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-glow sm:bottom-7 sm:right-7"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/30" />
        <WhatsAppIcon className="h-6 w-6" />
      </span>
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-[14rem] sm:inline">
        {t.footer.whatsapp}
      </span>
    </a>
  );
}
