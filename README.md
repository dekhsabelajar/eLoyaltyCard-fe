# E-Loyalty Card — Frontend & PWA (`eLoyaltyCard-fe`)

Aplikasi web fullstack & PWA Kasir untuk platform kartu stamp loyalitas digital **E-Loyalty Card**, dibangun dengan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, dan **Framer Motion**.

## Portal & Fitur Utama
- **Landing Page (`/`)**: Pratinjau interaktif kartu member fisik VIP, navigasi cepat ke semua portal, dan pemilih tema Light (*Warm Luxury*) & Dark (*Midnight Luxury*).
- **Portal Pelanggan (`/c/[slug]`)**:
  - Akses instan hanya dengan nomor WhatsApp (tanpa install aplikasi atau membuat akun).
  - Kartu member fisik digital (`LuxuryCard`) dengan chip EMV emas, segel stamp foil timbul, progress ring, dan progres hadiah berikutnya.
  - QR Code kontras tinggi (`#000000` di atas `#FFFFFF`) dengan mode layar penuh (**Perbesar QR**) dan pembaruan stamp *real-time* via Supabase Realtime.
- **PWA Kasir (`/cashier`)**:
  - Login cabang dengan **PIN 6 digit** (dilengkapi toggle lihat/sembunyikan PIN).
  - **Live QR Scanner** dual-engine (`BarcodeDetector` + `jsQR`) + pemilih kamera depan/belakang, upload foto QR, dan fallback input nomor WhatsApp.
  - Auto-stamp menu default, proteksi *anti-double stamp cooldown*, **Undo** batas 5 menit, **Tukar Hadiah**, dan tab **QR Meja** untuk discan pelanggan.
- **Owner Dashboard (`/owner`)**:
  - Onboarding dengan 8 template usaha, kustomisasi kartu & logo, analitik aktivitas harian, daftar **Perlu Disapa** (`wa.me`), manajemen multi-cabang & kasir, QR Meja, export `.xlsx`, dan pengarsipan data.

## Tech Stack
- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS + Framer Motion + Lucide Icons
- QR Generator & Scanner: `qrcode.react` (`QRCodeCanvas`) + `jsqr` + WebRTC / `BarcodeDetector`
- State & Realtime: `@tanstack/react-query` + `@supabase/supabase-js`

## Setup & Menjalankan Lokal
1. Install dependensi:
   ```bash
   npm install
   ```
2. Buat file `.env.local` (lihat `.env.example`):
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:4000/api
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

## Verifikasi & Build
```bash
npm run typecheck
npm run lint
npm run build
```

## Deployment (Vercel)
Impor repositori ini di **Vercel** (Framework Preset: `Next.js`) dan atur Environment Variables:
- `NEXT_PUBLIC_API_URL` (URL HTTPS backend Express Anda)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
