'use client';

import {
  ArrowRight,
  Award,
  CheckCircle2,
  LayoutDashboard,
  Moon,
  QrCode,
  Smartphone,
  Sparkles,
  Sun,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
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

export default function HomePage() {
  const { dark, toggleTheme } = useTheme();
  const [slug, setSlug] = useState('kopi-senja');

  return (
    <main className="min-h-screen px-4 py-8 md:py-14 max-w-6xl mx-auto">
      <header className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl luxury-gradient border border-[#C6A75E]/50 flex items-center justify-center text-[#C6A75E] font-bold shadow-md">
            EL
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">E-Loyalty Card</h1>
            <p className="text-xs opacity-70">Warm Luxury Digital Stamp Platform</p>
          </div>
        </div>
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-2xl border border-[#C6A75E]/30 bg-white/70 dark:bg-[#1F2A44] hover:border-[#C6A75E] transition shadow-sm"
          aria-label="Toggle Theme"
        >
          {dark ? <Sun className="w-5 h-5 text-[#C6A75E]" /> : <Moon className="w-5 h-5 text-[#1F2A44]" />}
        </button>
      </header>

      {/* 2-Column Hero Showcase */}
      <section className="luxury-gradient rounded-[32px] p-7 sm:p-10 md:p-12 text-[#E8DCC8] shadow-2xl border border-[#C6A75E]/35 mb-10 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#C6A75E]/15 blur-3xl pointer-events-none" />
        <div className="grid lg:grid-cols-12 gap-8 items-center relative">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C6A75E]/20 border border-[#C6A75E]/35 text-[#e7d195] text-xs font-semibold">
              <Award className="w-3.5 h-3.5" /> Tanpa Install Aplikasi • Real-Time Stamp
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.15]">
              Tinggalkan Kartu Kertas. Hadirkan Loyalitas Digital Elegan.
            </h2>
            <p className="text-sm sm:text-base text-[#E8DCC8]/80 max-w-xl">
              Pelanggan cukup memasukkan nomor WhatsApp, kasir melakukan scan QR dalam hitungan detik melalui PWA,
              dan pemilik usaha memantau analitik serta retensi pelanggan secara real-time.
            </p>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A75E]" /> Tanpa Aplikasi
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
                <Zap className="w-3.5 h-3.5 text-[#C6A75E]" /> Scan &lt; 1 Detik
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
                <Sparkles className="w-3.5 h-3.5 text-[#C6A75E]" /> Realtime Sync
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center max-w-md pt-2">
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                placeholder="Masukkan slug usaha (cth: kopi-senja)"
                className="flex-1 px-4 py-3.5 rounded-2xl bg-white/10 border border-[#C6A75E]/35 text-white placeholder:text-white/50 focus:outline-none focus:border-[#C6A75E]"
              />
              <Link
                href={`/c/${slug || 'kopi-senja'}`}
                className="px-6 py-3.5 rounded-2xl gold-shimmer text-[#121826] font-bold text-center shadow-lg hover:opacity-95 transition inline-flex items-center justify-center gap-2"
              >
                Buka Kartu Pelanggan <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] uppercase tracking-widest text-[#C6A75E] font-bold">
                Live Preview Kartu Pelanggan
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#C6A75E]/20 text-[#e7d195] font-semibold">
                Physical VIP Look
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

      {/* 3 Portal Cards */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        <Link
          href={`/c/${slug || 'kopi-senja'}`}
          className="group rounded-3xl p-6 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 hover:border-[#C6A75E] hover:-translate-y-1 transition-all shadow-sm hover:shadow-xl flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-2xl gold-shimmer flex items-center justify-center mb-4 shadow-md">
              <Smartphone className="w-6 h-6 text-[#121826]" />
            </div>
            <h3 className="font-bold text-lg mb-1.5">Portal Pelanggan</h3>
            <p className="text-sm opacity-75 mb-4">
              Akses instan via nomor WhatsApp, kartu member fisik digital, QR Code kontras tinggi, &amp; daftar hadiah.
            </p>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#C6A75E]/20 text-xs font-bold text-[#C6A75E]">
            <span>Akses WhatsApp</span>
            <span className="group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
              Buka Portal <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>

        <Link
          href="/cashier"
          className="group rounded-3xl p-6 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 hover:border-[#C6A75E] hover:-translate-y-1 transition-all shadow-sm hover:shadow-xl flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-2xl gold-shimmer flex items-center justify-center mb-4 shadow-md">
              <QrCode className="w-6 h-6 text-[#121826]" />
            </div>
            <h3 className="font-bold text-lg mb-1.5">PWA Kasir</h3>
            <p className="text-sm opacity-75 mb-4">
              Login PIN 6 digit, Live QR Scanner auto-stamp, anti-double cooldown, undo 5 menit, QR meja &amp; redeem hadiah.
            </p>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#C6A75E]/20 text-xs font-bold text-[#C6A75E]">
            <span>Mobile First PWA</span>
            <span className="group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
              Buka Portal <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>

        <Link
          href="/owner"
          className="group rounded-3xl p-6 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 hover:border-[#C6A75E] hover:-translate-y-1 transition-all shadow-sm hover:shadow-xl flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-2xl gold-shimmer flex items-center justify-center mb-4 shadow-md">
              <LayoutDashboard className="w-6 h-6 text-[#121826]" />
            </div>
            <h3 className="font-bold text-lg mb-1.5">Owner Dashboard</h3>
            <p className="text-sm opacity-75 mb-4">
              8 template usaha, kustomisasi kartu, analitik harian, daftar Perlu Disapa WA, multi-cabang &amp; export Excel.
            </p>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#C6A75E]/20 text-xs font-bold text-[#C6A75E]">
            <span>Analitik &amp; Manajemen</span>
            <span className="group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
              Buka Portal <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>
      </section>

      {/* Supported Business Categories Strip */}
      <section className="rounded-3xl p-5 bg-[#E8DCC8]/50 dark:bg-[#1F2A44]/70 border border-[#C6A75E]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#C6A75E] shrink-0">
          Cocok untuk 8+ Jenis Usaha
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
    </main>
  );
}
