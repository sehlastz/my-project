# 🌍 Shahla Academy — İngilis & Rus dili kursu saytı

Müasir, premium və tam responsive **iki dilli (Azərbaycan / Rus)** dil kursu saytı.
Marketinq səhifəsi + sınaq dərsi rezervasiyası (1 AZN ödəniş) + tələbələr üçün
şəxsi kabinet + müəllim (admin) paneli.

> Modern, premium, fully responsive **bilingual (AZ / RU)** language-course
> website with a payment-gated trial booking, a student cabinet and a teacher
> admin panel.

---

## ✨ Xüsusiyyətlər

- **Ana səhifə** — hero, kurslar və qiymətlər (qrup / fərdi / rus dili), sınaq
  dərsi, "Niyə biz?", inkişaf etdirilən bacarıqlar (✍️📖🎧🗣️), kabinet tanıtımı.
- **Dil keçidi** — 🇦🇿 Azərbaycanca / 🇷🇺 Русский (localStorage-da yadda saxlanır).
- **Sınaq dərsi rezervasiyası** — ad, telefon, e-mail, səviyyə, gün/saat → 1 AZN
  ödəniş (stub) → təsdiq.
- **Şəxsi kabinet** (tələbə): Kitabxana, Oxu mətnləri, Listening, Video dərslər,
  Worksheets, Speaking Club, Ev tapşırıqları, **Progress Tracking** (faiz, xal,
  nişanlar / badges).
- **Admin paneli** (müəllim): material əlavə etmə (PDF / Word / audio / video
  yükləmə və ya link), tələbə və qrup yaratma, ev tapşırığı təyini, rezervasiyalar,
  dərs cədvəli.
- **Dizayn** — ağ fon + mavi-yaşıl tonlar, yumşaq kölgələr, yuvarlaq künclər,
  smooth animasiyalar, daimi görünən WhatsApp düyməsi, footer-də Instagram /
  TikTok / YouTube.

## 🧱 Texnologiya

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS** (premium dizayn sistemi)
- **node:sqlite** (Node 22-nin daxili SQLite-ı — əlavə asılılıq yoxdur)
- Auth: HMAC-imzalanmış httpOnly cookie sessiyaları, `scrypt` ilə şifrə hashlama

## 🚀 İşə salma

```bash
npm install
npm run dev      # http://localhost:3000
# və ya production:
npm run build && npm start
```

> Node **22+** tələb olunur (daxili `node:sqlite` üçün). Verilənlər bazası ilk
> işə salındıqda avtomatik `data/app.db` faylında yaradılır və seed olunur.

## 🔑 Demo hesablar

| Rol | İstifadəçi adı | Şifrə |
|-----|----------------|-------|
| 👨‍🏫 Admin (müəllim) | `admin` | `admin123` |
| 🎓 Tələbə | `student` | `student123` |

## 🔌 İnteqrasiya nöqtələri (stub → real)

Hazırda ödəniş və bildirişlər **stub** (placeholder) şəklindədir. Real sistemə
keçmək üçün:

1. **Ödəniş (1 AZN)** — `src/app/reserve/page.tsx` (frontend gözləmə) və
   `src/app/api/reservations/route.ts` (`paid=1` qoyulur). Stripe / Paddle və ya
   yerli provayder (e.g. Pulpal) ilə əvəz edin.
2. **E-mail / WhatsApp bildirişi** — `src/app/api/reservations/route.ts` içində
   `NOTE` qeydli yer. Rezervasiya təsdiqləndikdən sonra dərsin tarix/saat/linkini
   göndərmək üçün email API (Resend/SendGrid) və ya WhatsApp Cloud API əlavə edin.
3. **Əlaqə məlumatları** — `src/lib/site.ts` (WhatsApp nömrəsi, e-mail, telefon,
   Instagram / TikTok / YouTube linkləri) öz məlumatlarınızla yeniləyin.
4. **Sessiya açarı** — production-da `AUTH_SECRET` mühit dəyişənini təyin edin.

## 📁 Struktur

```
src/
  app/
    page.tsx            # Ana səhifə
    reserve/            # Sınaq dərsi rezervasiyası
    login/              # Giriş
    cabinet/            # Tələbə kabineti (bütün bölmələr)
    admin/              # Müəllim admin paneli
    api/                # Backend route-lar (auth, materials, reservations, ...)
  components/           # Navbar, Footer, WhatsApp, kartlar, ikonlar
  lib/                  # db.ts (sqlite), auth.ts, i18n.ts (AZ/RU), site.ts
```

## 📝 Qeydlər

- `data/app.db` və `public/uploads/*` runtime məlumatlarıdır və git-ə daxil
  edilmir (`.gitignore`).
- Yüklənən fayllar `public/uploads/` qovluğunda saxlanılır.
