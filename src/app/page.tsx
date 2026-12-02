'use client';

import { Award, LayoutDashboard, Moon, QrCode, Smartphone, Sun } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useTheme } from '@/components/Providers';

export default function HomePage() {
  const { dark, toggleTheme } = useTheme();
  const [slug, setSlug] = useState('kopi-senja');

  return (
    <main className="min-h-screen px-4 py-8 md:py-16 max-w-5xl mx-auto">
      <header className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl luxury-gradient border border-[#C6A75E]/40 flex items-center justify-center text-[#C6A75E] font-bold">
            EL
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">E-Loyalty Card</h1>
            <p className="text-xs opacity-70">Warm Luxury Digital Stamp Platform</p>
          </div>
        </div>
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-2xl border border-[#C6A75E]/30 bg-white/60 dark:bg-[#1F2A44] hover:border-[#C6A75E] transition"
          aria-label="Toggle Theme"
        >
          {dark ? <Sun className="w-5 h-5 text-[#C6A75E]" /> : <Moon className="w-5 h-5 text-[#1F2A44]" />}
        </button>
      </header>

      <section className="luxury-gradient rounded-3xl p-8 md:p-12 text-[#E8DCC8] shadow-2xl border border-[#C6A75E]/30 mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C6A75E]/20 text-[#C6A75E] text-xs font-semibold mb-4">
          <Award className="w-3.5 h-3.5" /> Tanpa Install Aplikasi • Real-Time Stamp
        </span>
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
          Tinggalkan Kartu Kertas. Hadirkan Loyalitas Digital Elegan.
        </h2>
        <p className="text-sm md:text-base text-[#E8DCC8]/80 max-w-2xl mb-8">
          Pelanggan cukup memasukkan nomor WhatsApp, kasir melakukan scan QR dalam hitungan detik melalui PWA,
          dan pemilik usaha memantau analitik serta retensi pelanggan secara real-time.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center max-w-md">
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
            placeholder="Masukkan slug usaha (cth: kopi-senja)"
            className="flex-1 px-4 py-3 rounded-2xl bg-white/10 border border-[#C6A75E]/30 text-white placeholder:text-white/50 focus:outline-none focus:border-[#C6A75E]"
          />
          <Link
            href={`/c/${slug || 'kopi-senja'}`}
            className="px-6 py-3 rounded-2xl gold-shimmer text-[#121826] font-bold text-center shadow-lg hover:opacity-95 transition"
          >
            Buka Kartu Pelanggan
          </Link>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        <Link
          href={`/c/${slug || 'kopi-senja'}`}
          className="group rounded-3xl p-6 bg-[#E8DCC8]/60 dark:bg-[#1F2A44] border border-[#C6A75E]/25 hover:border-[#C6A75E] transition shadow-sm"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#C6A75E]/20 flex items-center justify-center mb-4">
            <Smartphone className="w-6 h-6 text-[#C6A75E]" />
          </div>
          <h3 className="font-bold text-lg mb-1">Portal Pelanggan</h3>
          <p className="text-sm opacity-75">
            Akses instan via nomor WhatsApp, QR Code unik, animasi stamp real-time & daftar hadiah.
          </p>
        </Link>

        <Link
          href="/cashier"
          className="group rounded-3xl p-6 bg-[#E8DCC8]/60 dark:bg-[#1F2A44] border border-[#C6A75E]/25 hover:border-[#C6A75E] transition shadow-sm"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#C6A75E]/20 flex items-center justify-center mb-4">
            <QrCode className="w-6 h-6 text-[#C6A75E]" />
          </div>
          <h3 className="font-bold text-lg mb-1">PWA Kasir</h3>
          <p className="text-sm opacity-75">
            Login PIN 6 digit, Live QR Scanner auto-stamp, anti-double cooldown, undo 5 menit & redeem hadiah.
          </p>
        </Link>

        <Link
          href="/owner"
          className="group rounded-3xl p-6 bg-[#E8DCC8]/60 dark:bg-[#1F2A44] border border-[#C6A75E]/25 hover:border-[#C6A75E] transition shadow-sm"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#C6A75E]/20 flex items-center justify-center mb-4">
            <LayoutDashboard className="w-6 h-6 text-[#C6A75E]" />
          </div>
          <h3 className="font-bold text-lg mb-1">Owner Dashboard</h3>
          <p className="text-sm opacity-75">
            8 template usaha, kustomisasi kartu, analitik, daftar Perlu Disapa WA, multi-cabang & export Excel.
          </p>
        </Link>
      </section>
    </main>
  );
}
