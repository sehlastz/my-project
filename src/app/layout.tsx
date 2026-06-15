import type { Metadata, Viewport } from "next";
import "./globals.css";
import { I18nProvider } from "./providers";

export const metadata: Metadata = {
  title: "Shahla Academy — İngilis & Rus dili kursları",
  description:
    "Premium onlayn ingilis və rus dili məktəbi. Qrup və fərdi dərslər, sınaq dərsi, tələbələr üçün şəxsi kabinet. Cambridge & British Council üslubunda peşəkar təlim.",
  keywords: [
    "ingilis dili kursu",
    "english course",
    "rus dili kursu",
    "online english",
    "IELTS",
    "Shahla Academy",
  ],
};

export const viewport: Viewport = {
  themeColor: "#138888",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="az">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
