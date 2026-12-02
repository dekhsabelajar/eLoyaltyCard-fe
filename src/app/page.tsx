'use client';

import {
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  Crown,
  MessageCircle,
  Moon,
  QrCode,
  ShieldCheck,
  Sparkles,
  Sun,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { LuxuryCard } from '@/components/LuxuryCard';
import { useTheme } from '@/components/Providers';

const BUSINESS_CATEGORIES = [
  'Kafe & Kuliner',
  'Barbershop',
  'Laundry',
  'Cuci Motor & Mobil',
  'Cuci Sepatu',
  'Nail Art',
  'Pijat & Spa',
  'Retail & Lainnya',
];

const PRICING_TIERS = [
  {
    code: 'free',
    name: 'Gratis (Free)',
    price: 'Rp 0',
    quota: '30x Stamp',
    desc: 'Cocok untuk uji coba langsung di kasir tanpa biaya awal.',
    features: [
      'Kuota 30x stamp gratis',
      'Kartu member fisik digital & QR Meja',
      'PWA Kasir + Anti-Double Stamp & Undo 5 Menit',
      'Analitik dasar & 8 template usaha',
    ],
    cta: 'Mulai Gratis Sekarang',
    popular: false,
  },
  {
    code: 'starter',
    name: 'Paket 50 Stamp',
    price: 'Rp 50.000',
    quota: '+50x Stamp',
    desc: 'Top-up fleksibel untuk bisnis yang mulai ramai kunjungan ulang.',
    features: [
      'Tambahan +50x kuota stamp aktif',
      'Kustomisasi penuh logo, warna & ikon stamp',
      'Daftar retensi Perlu Disapa via WhatsApp',
      'Export laporan pelanggan & transaksi (.xlsx)',
    ],
    cta: 'Pilih Paket 50 Stamp',
    popular: false,
  },
  {
    code: 'pro',
    name: 'Paket 500 Stamp',
    price: 'Rp 399.000',
    quota: '+500x Stamp',
    desc: 'Paling hemat untuk bisnis aktif & operasional multi-cabang.',
    features: [
      'Tambahan +500x kuota stamp (hemat Rp 101.000)',
      'Multi-cabang & multi-kasir PIN 6 digit',
      'Analitik cabang tersibuk & menu terlaris',
      'Pengarsipan data transaksi > 12 bulan',
    ],
    cta: 'Pilih Paket 500 Stamp',
    popular: true,
  },
];

export default function HomePage() {
  const { dark, toggleTheme } = useTheme();

  return (
    <main className="min-h-screen px-4 sm:px-6 lg:px-8 py-6 md:py-10 max-w-6xl mx-auto">
      {/* Navbar */}
      <header className="flex items-center justify-between gap-4 mb-10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl luxury-gradient border border-[#C6A75E]/50 flex items-center justify-center text-[#C6A75E] font-bold shadow-md">
            EL
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">E-Loyalty Card</h1>
            <p className="text-xs opacity-70 hidden sm:block">Platform Loyalitas Digital untuk Pemilik Usaha</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
          <a href="#keunggulan" className="opacity-75 hover:opacity-100 hover:text-[#C6A75E] transition">
            Keunggulan
          </a>
          <a href="#harga" className="opacity-75 hover:opacity-100 hover:text-[#C6A75E] transition">
            Harga
          </a>
          <Link href="/cashier" className="opacity-75 hover:opacity-100 hover:text-[#C6A75E] transition">
            PWA Kasir
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-2xl border border-[#C6A75E]/30 bg-white/70 dark:bg-[#1F2A44] hover:border-[#C6A75E] transition shadow-sm"
            aria-label="Toggle Theme"
          >
            {dark ? <Sun className="w-4 h-4 text-[#C6A75E]" /> : <Moon className="w-4 h-4 text-[#1F2A44]" />}
          </button>
          <Link
            href="/owner"
            className="px-4 py-2.5 rounded-2xl gold-shimmer text-[#121826] font-bold text-xs sm:text-sm shadow-md hover:opacity-95 transition"
          >
            Masuk / Daftar Owner
          </Link>
        </div>
      </header>

      {/* B2B Hero Showcase */}
      <section className="luxury-gradient rounded-[32px] p-7 sm:p-10 md:p-12 text-[#E8DCC8] shadow-2xl border border-[#C6A75E]/35 mb-14 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#C6A75E]/15 blur-3xl pointer-events-none" />
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center relative">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C6A75E]/20 border border-[#C6A75E]/35 text-[#e7d195] text-xs font-semibold">
              <Award className="w-3.5 h-3.5" /> Khusus Pemilik Usaha Modern • Mulai Gratis 30 Stamp
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.15]">
              Ubah Pembeli Sekali Datang Menjadi Pelanggan Setia.
            </h2>
            <p className="text-sm sm:text-base text-[#E8DCC8]/85 max-w-xl leading-relaxed">
              Hentikan biaya cetak kartu kertas yang mudah hilang &amp; dipalsukan. Pelanggan Anda cukup scan QR di meja
              kasir tanpa install aplikasi, sementara Anda memantau omzet loyalitas, analitik cabang, dan retensi WA
              dari satu dashboard elegan.
            </p>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A75E]" /> Setup 2 Menit (8 Template)
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
                <Zap className="w-3.5 h-3.5 text-[#C6A75E]" /> PWA Kasir Anti-Curang
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
                <Sparkles className="w-3.5 h-3.5 text-[#C6A75E]" /> Pop-up Animasi Real-time
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/owner"
                className="px-6 py-3.5 rounded-2xl gold-shimmer text-[#121826] font-bold text-sm text-center shadow-lg hover:opacity-95 transition inline-flex items-center justify-center gap-2"
              >
                Buat Kartu Bisnis Gratis <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/cashier"
                className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-[#C6A75E]/40 text-[#E8DCC8] font-bold text-sm text-center transition inline-flex items-center justify-center gap-2"
              >
                <QrCode className="w-4 h-4 text-[#C6A75E]" /> Buka PWA Kasir
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] uppercase tracking-widest text-[#C6A75E] font-bold">
                Contoh Kartu Member Bisnis Anda
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#C6A75E]/20 text-[#e7d195] font-semibold">
                100% Kustomisasi
              </span>
            </div>
            <div className="lg:rotate-1 transition-transform hover:rotate-0 duration-300">
              <LuxuryCard
                businessName="Kopi Senja"
                customerName="Budi Santoso"
                whatsappNumber="6281234567890"
                currentStamps={7}
                maxStamps={10}
                stampIcon="coffee"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Keunggulan untuk Owner */}
      <section id="keunggulan" className="mb-16 space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C6A75E] font-bold">Dirancang untuk Pemilik Usaha</p>
          <h3 className="text-2xl sm:text-3xl font-bold mt-1">Semua yang Anda Butuhkan untuk Meningkatkan Repeat Order</h3>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: QrCode,
              title: 'QR Meja & PWA Kasir',
              desc: 'Cukup pajang QR meja. Pelanggan scan tanpa download app, kasir beri stamp cepat dengan proteksi anti-dobel & Undo 5 menit.',
            },
            {
              icon: BarChart3,
              title: 'Analitik Real-Time',
              desc: 'Pantau jumlah pelanggan, tren stamp harian, menu terlaris, hingga cabang tersibuk langsung dari dashboard Owner.',
            },
            {
              icon: MessageCircle,
              title: 'Retensi "Perlu Disapa"',
              desc: 'Deteksi otomatis pelanggan yang lama tidak kembali (>30 hari) dan kirim pesan sapaan personal ke WhatsApp dalam 1 klik.',
            },
            {
              icon: Building2,
              title: 'Multi-Cabang & Excel',
              desc: 'Kelola banyak cabang dengan akun kasir PIN 6 digit terenkripsi, plus export laporan pelanggan & transaksi ke `.xlsx`.',
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-3xl p-6 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/25 shadow-sm hover:border-[#C6A75E] transition"
              >
                <div className="w-11 h-11 rounded-2xl gold-shimmer flex items-center justify-center mb-4 shadow">
                  <Icon className="w-5 h-5 text-[#121826]" />
                </div>
                <h4 className="font-bold text-base mb-1.5">{f.title}</h4>
                <p className="text-xs sm:text-sm opacity-75 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="harga" className="mb-16 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C6A75E] font-bold">Harga Transparan Berbasis Kuota</p>
          <h3 className="text-2xl sm:text-3xl font-bold mt-1">Bayar Sesuai Pertumbuhan Pelanggan Anda</h3>
          <p className="text-sm opacity-75 mt-2">
            Mulai gratis dengan 30x stamp. Top-up kuota kapan saja tanpa biaya langganan bulanan yang mengikat.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.code}
              className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between relative transition ${
                tier.popular
                  ? 'luxury-gradient text-[#E8DCC8] border-2 border-[#C6A75E] shadow-2xl md:-translate-y-2'
                  : 'bg-white/85 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-sm'
              }`}
            >
              {tier.popular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full gold-shimmer text-[#121826] text-[11px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1 shadow">
                  <Crown className="w-3.5 h-3.5" /> Paling Hemat
                </span>
              )}

              <div>
                <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-bold">{tier.quota}</p>
                <h4 className={`text-xl font-bold mt-1 ${tier.popular ? 'text-white' : ''}`}>{tier.name}</h4>
                <p className={`text-3xl font-extrabold mt-3 ${tier.popular ? 'text-[#e7d195]' : 'text-[#C6A75E]'}`}>
                  {tier.price}
                </p>
                <p className={`text-xs mt-2 leading-relaxed ${tier.popular ? 'text-[#E8DCC8]/80' : 'opacity-75'}`}>
                  {tier.desc}
                </p>

                <ul className="mt-5 space-y-2.5 text-xs">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#C6A75E] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/owner"
                className={`mt-7 w-full py-3.5 rounded-2xl font-bold text-xs text-center transition inline-flex items-center justify-center gap-1.5 ${
                  tier.popular
                    ? 'gold-shimmer text-[#121826] shadow-lg hover:opacity-95'
                    : 'bg-[#1F2A44] dark:bg-[#121826] text-[#E8DCC8] border border-[#C6A75E]/40 hover:border-[#C6A75E]'
                }`}
              >
                {tier.cta} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Supported Business Categories Strip */}
      <section className="rounded-3xl p-5 bg-[#E8DCC8]/50 dark:bg-[#1F2A44]/70 border border-[#C6A75E]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-[#C6A75E] shrink-0">
          8 Template Usaha Siap Pakai
        </span>
        <div className="flex flex-wrap gap-2">
          {BUSINESS_CATEGORIES.map((cat) => (
            <span
              key={cat}
              className="px-3 py-1 rounded-full text-xs font-semibold bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/25"
            >
              {cat}
            </span>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#C6A75E]/20 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs opacity-75">
        <p>© {new Date().getFullYear()} E-Loyalty Card — Platform Kartu Stamp Digital</p>
        <div className="flex items-center gap-4">
          <Link href="/owner" className="hover:text-[#C6A75E] font-semibold">
            Owner Dashboard
          </Link>
          <Link href="/cashier" className="hover:text-[#C6A75E] font-semibold">
            PWA Kasir
          </Link>
          <Link href="/admin" className="hover:text-[#C6A75E] font-semibold inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Admin
          </Link>
        </div>
      </footer>
    </main>
  );
}
