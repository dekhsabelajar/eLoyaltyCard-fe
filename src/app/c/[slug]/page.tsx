'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Gift, History, Loader2, Moon, QrCode, RotateCcw, Sun } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { CrispQrCode } from '@/components/CrispQrCode';
import { LuxuryCard } from '@/components/LuxuryCard';
import { LuxuryNotice } from '@/components/LuxuryNotice';
import { useTheme } from '@/components/Providers';
import { StampCelebrationModal } from '@/components/StampCelebrationModal';
import { apiFetch } from '@/lib/api';
import { buildCustomerQrValue } from '@/lib/qr';
import { supabaseBrowser } from '@/lib/supabase';

interface BusinessInfo {
  id: string;
  slug: string;
  name: string;
  template_type: string;
  logo_url?: string | null;
  card_config: {
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
    stampIcon?: string;
    maxStamps?: number;
  };
}

interface Reward {
  id: string;
  title: string;
  stamps_required: number;
  description?: string;
}

interface Customer {
  id: string;
  whatsapp_number: string;
  name?: string | null;
  current_stamps: number;
  total_stamps_earned: number;
}

interface Transaction {
  id: string;
  type: 'STAMP' | 'REDEEM';
  stamps_delta: number;
  is_undone: boolean;
  created_at: string;
  menus?: { name: string } | null;
  rewards?: { title: string } | null;
  branches?: { name: string } | null;
}

export default function CustomerCardPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const { dark, toggleTheme } = useTheme();

  const [business, setBusiness] = useState<BusinessInfo | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [waInput, setWaInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'card' | 'rewards' | 'history'>('card');
  const [stampToast, setStampToast] = useState<string | null>(null);
  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const [unlockedRewardTitle, setUnlockedRewardTitle] = useState<string | null>(null);

  const loadBusiness = () => {
    if (!slug) return;
    setLoading(true);
    setError('');
    apiFetch<{ business: BusinessInfo; rewards: Reward[] }>(`/public/business/${slug}`)
      .then((res) => {
        setBusiness(res.business);
        setRewards(res.rewards);
        const savedWa = localStorage.getItem(`eloyalty_wa_${slug}`);
        if (savedWa) {
          return apiFetch<{
            business: BusinessInfo;
            customer: Customer;
            rewards: Reward[];
            transactions: Transaction[];
          }>('/public/customers/access', {
            method: 'POST',
            body: JSON.stringify({ slug, whatsapp_number: savedWa }),
          }).then((accessRes) => {
            setCustomer(accessRes.customer);
            setTransactions(accessRes.transactions);
          });
        }
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBusiness();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Realtime subscription for live stamp animation
  useEffect(() => {
    if (!customer?.id) return;

    const channel = supabaseBrowser
      .channel(`customer-${customer.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'customers', filter: `id=eq.${customer.id}` },
        (payload) => {
          const updated = payload.new as Customer;
          setCustomer((prev) => {
            if (prev && updated.current_stamps > prev.current_stamps) {
              const newlyUnlocked = rewards.find(
                (r) => prev.current_stamps < r.stamps_required && updated.current_stamps >= r.stamps_required
              );
              setUnlockedRewardTitle(newlyUnlocked?.title ?? null);
              setCelebrationOpen(true);
              setStampToast('Stamp baru masuk! Terima kasih telah berkunjung.');
              setTimeout(() => setStampToast(null), 4500);
            }
            return updated;
          });
          apiFetch<{ customer: Customer; transactions: Transaction[] }>(`/public/customers/${customer.id}`)
            .then((res) => setTransactions(res.transactions))
            .catch(() => {});
        }
      )
      .subscribe();

    return () => {
      supabaseBrowser.removeChannel(channel);
    };
  }, [customer?.id, rewards]);

  const handleAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        business: BusinessInfo;
        customer: Customer;
        rewards: Reward[];
        transactions: Transaction[];
      }>('/public/customers/access', {
        method: 'POST',
        body: JSON.stringify({ slug, whatsapp_number: waInput, name: nameInput || undefined }),
      });
      localStorage.setItem(`eloyalty_wa_${slug}`, res.customer.whatsapp_number);
      setCustomer(res.customer);
      setRewards(res.rewards);
      setTransactions(res.transactions);
    } catch (err: any) {
      setError(err.message || 'Gagal membuka kartu');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen max-w-md mx-auto px-4 pt-6 space-y-5 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-10 w-44 rounded-2xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
          <div className="h-9 w-9 rounded-xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
        </div>
        <div className="h-64 rounded-3xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
        <div className="h-56 rounded-3xl bg-[#E8DCC8]/40 dark:bg-[#1F2A44]" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="max-w-sm w-full rounded-3xl p-8 bg-[#E8DCC8]/50 dark:bg-[#1F2A44] border border-[#C6A75E]/30 space-y-4">
          <h1 className="text-xl font-bold">Usaha Tidak Ditemukan</h1>
          <p className="text-sm opacity-75">{error || 'Periksa kembali link atau QR code meja kasir.'}</p>
          <div className="flex gap-2 justify-center pt-2">
            <button
              onClick={loadBusiness}
              className="px-4 py-2.5 rounded-2xl gold-shimmer text-[#121826] font-bold text-xs flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Coba Lagi
            </button>
            <Link
              href="/"
              className="px-4 py-2.5 rounded-2xl border border-[#C6A75E]/40 text-xs font-bold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-10 max-w-md md:max-w-3xl lg:max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="p-2 rounded-xl border border-[#C6A75E]/30 bg-white/50 dark:bg-[#1F2A44]"
            aria-label="Kembali ke Beranda"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-semibold">Digital Loyalty</p>
            <h1 className="text-xl font-bold">{business.name}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {customer && (
            <div className="hidden md:flex items-center gap-1.5 bg-white/70 dark:bg-[#1F2A44] p-1 rounded-2xl border border-[#C6A75E]/25">
              <button
                onClick={() => setTab('card')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  tab === 'card' ? 'gold-shimmer text-[#121826]' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" /> Kartu &amp; QR
              </button>
              <button
                onClick={() => setTab('rewards')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  tab === 'rewards' ? 'gold-shimmer text-[#121826]' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <Gift className="w-3.5 h-3.5" /> Hadiah
              </button>
              <button
                onClick={() => setTab('history')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  tab === 'history' ? 'gold-shimmer text-[#121826]' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <History className="w-3.5 h-3.5" /> Riwayat
              </button>
            </div>
          )}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-[#C6A75E]/30 bg-white/50 dark:bg-[#1F2A44]"
            aria-label="Toggle Theme"
          >
            {dark ? <Sun className="w-4 h-4 text-[#C6A75E]" /> : <Moon className="w-4 h-4 text-[#1F2A44]" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {stampToast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="mb-4"
          >
            <LuxuryNotice
              variant="success"
              message={stampToast}
              onDismiss={() => setStampToast(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {customer && (
        <StampCelebrationModal
          open={celebrationOpen}
          businessName={business.name}
          currentStamps={customer.current_stamps}
          maxStamps={business.card_config?.maxStamps || 10}
          unlockedRewardTitle={unlockedRewardTitle}
          onClose={() => setCelebrationOpen(false)}
        />
      )}

      {!customer ? (
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleAccess}
          className="max-w-md mx-auto md:my-10 rounded-3xl p-6 sm:p-7 bg-[#E8DCC8]/60 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-xl space-y-4"
        >
          <h2 className="text-lg font-bold">Buka Kartu Stamp Anda</h2>
          <p className="text-xs opacity-75">
            Cukup masukkan nomor WhatsApp Anda. Tanpa registrasi akun &amp; tanpa download aplikasi.
          </p>
          {error && <LuxuryNotice variant="error" message={error} onDismiss={() => setError('')} />}
          <div>
            <label className="block text-xs font-semibold mb-1">Nomor WhatsApp *</label>
            <input
              type="tel"
              required
              value={waInput}
              onChange={(e) => setWaInput(e.target.value)}
              placeholder="081234567890"
              className="w-full px-4 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 focus:outline-none focus:border-[#C6A75E]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Nama Panggilan (Opsional)</label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Contoh: Budi"
              className="w-full px-4 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 focus:outline-none focus:border-[#C6A75E]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-2xl gold-shimmer text-[#121826] font-bold shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? 'Memuat Kartu...' : 'Lihat Kartu Loyalty Saya'}
          </button>
        </motion.form>
      ) : (
        <>
          {tab === 'card' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-7 items-start">
              <div className="md:col-span-7 space-y-5">
                <LuxuryCard
                  businessName={business.name}
                  logoUrl={business.logo_url}
                  customerName={customer.name}
                  whatsappNumber={customer.whatsapp_number}
                  currentStamps={customer.current_stamps}
                  maxStamps={business.card_config?.maxStamps || 10}
                  stampIcon={business.card_config?.stampIcon || 'coffee'}
                  primaryColor={business.card_config?.primaryColor || '#1F2A44'}
                  accentColor={business.card_config?.accentColor || '#C6A75E'}
                />

                {rewards.length > 0 && (() => {
                  const nextReward =
                    rewards.find((r) => customer.current_stamps < r.stamps_required) ||
                    rewards[rewards.length - 1];
                  const readyToClaim = customer.current_stamps >= nextReward.stamps_required;
                  const progressPct = Math.min(
                    100,
                    Math.round((customer.current_stamps / nextReward.stamps_required) * 100)
                  );
                  return (
                    <div className="rounded-2xl p-4 bg-white/80 dark:bg-[#1F2A44]/90 border border-[#C6A75E]/30 shadow-sm space-y-2">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-bold flex items-center gap-1.5">
                          <Gift className="w-4 h-4 text-[#C6A75E]" />
                          {readyToClaim ? 'Hadiah Siap Diklaim!' : 'Progres Hadiah Berikutnya'}
                        </span>
                        <span className="font-semibold text-[#C6A75E]">
                          {readyToClaim
                            ? nextReward.title
                            : `Kurang ${nextReward.stamps_required - customer.current_stamps} stamp`}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#E8DCC8]/70 dark:bg-[#121826] overflow-hidden">
                        <div
                          className="h-full gold-shimmer rounded-full transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <p className="text-[11px] opacity-70 truncate">
                        Target: {nextReward.title} ({nextReward.stamps_required} stamp)
                      </p>
                    </div>
                  );
                })()}
              </div>

              <div className="md:col-span-5 rounded-3xl bg-white/90 dark:bg-[#1F2A44] border border-[#C6A75E]/35 shadow-xl overflow-hidden text-center">
                <div className="px-6 pt-5 pb-4 border-b border-dashed border-[#C6A75E]/35">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#C6A75E] font-bold">
                    Tunjukkan QR ke Kasir
                  </p>
                  <p className="text-[11px] opacity-70 mt-1">
                    Ketuk QR untuk memperbesar saat di-scan di meja kasir
                  </p>
                </div>
                <div className="p-6 flex flex-col items-center gap-3">
                  <CrispQrCode
                    value={buildCustomerQrValue(customer)}
                    size={208}
                    caption={`+${customer.whatsapp_number}`}
                  />
                  <button
                    onClick={() => {
                      localStorage.removeItem(`eloyalty_wa_${slug}`);
                      setCustomer(null);
                    }}
                    className="mt-1 text-xs underline opacity-60 hover:opacity-100"
                  >
                    Ganti Nomor WhatsApp
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'rewards' && (
            <div className="space-y-4">
              <h2 className="font-bold text-base">Daftar Hadiah Tersedia</h2>
              {rewards.length === 0 ? (
                <p className="text-sm opacity-70">Belum ada hadiah yang diatur.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {rewards.map((r) => {
                    const unlocked = customer.current_stamps >= r.stamps_required;
                    return (
                      <div
                        key={r.id}
                        className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                          unlocked
                            ? 'bg-[#C6A75E]/15 border-[#C6A75E]'
                            : 'bg-white/60 dark:bg-[#1F2A44] border-[#C6A75E]/20 opacity-80'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-sm">{r.title}</p>
                          {r.description && <p className="text-xs opacity-75">{r.description}</p>}
                          <p className="text-xs text-[#C6A75E] font-semibold mt-1">
                            Syarat: {r.stamps_required} Stamp
                          </p>
                        </div>
                        {unlocked ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full gold-shimmer text-[#121826] text-xs font-bold shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Siap Klaim
                          </span>
                        ) : (
                          <span className="text-xs opacity-70 shrink-0">
                            Kurang {r.stamps_required - customer.current_stamps}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-4">
              <h2 className="font-bold text-base">Riwayat Transaksi</h2>
              {transactions.length === 0 ? (
                <p className="text-sm opacity-70">Belum ada riwayat stamp.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className={`rounded-2xl p-4 bg-white/60 dark:bg-[#1F2A44] border border-[#C6A75E]/20 flex items-center justify-between ${
                        tx.is_undone ? 'opacity-50 line-through' : ''
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-sm">
                          {tx.type === 'STAMP'
                            ? tx.menus?.name || 'Stamp Kunjungan'
                            : `Tukar: ${tx.rewards?.title || 'Hadiah'}`}
                        </p>
                        <p className="text-xs opacity-70">
                          {new Date(tx.created_at).toLocaleString('id-ID')}
                          {tx.branches?.name ? ` • ${tx.branches.name}` : ''}
                        </p>
                      </div>
                      <span
                        className={`font-bold text-sm ${
                          tx.stamps_delta > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#C6A75E]'
                        }`}
                      >
                        {tx.stamps_delta > 0 ? `+${tx.stamps_delta}` : tx.stamps_delta}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <nav className="md:hidden fixed bottom-3 left-3 right-3 max-w-md mx-auto bg-white/95 dark:bg-[#1F2A44]/95 backdrop-blur-md border border-[#C6A75E]/30 rounded-2xl shadow-xl px-6 py-2.5 flex justify-around">
            <button
              onClick={() => setTab('card')}
              className={`flex flex-col items-center gap-1 text-xs font-semibold ${
                tab === 'card' ? 'text-[#C6A75E]' : 'opacity-60'
              }`}
            >
              <QrCode className="w-5 h-5" /> Kartu & QR
            </button>
            <button
              onClick={() => setTab('rewards')}
              className={`flex flex-col items-center gap-1 text-xs font-semibold ${
                tab === 'rewards' ? 'text-[#C6A75E]' : 'opacity-60'
              }`}
            >
              <Gift className="w-5 h-5" /> Hadiah
            </button>
            <button
              onClick={() => setTab('history')}
              className={`flex flex-col items-center gap-1 text-xs font-semibold ${
                tab === 'history' ? 'text-[#C6A75E]' : 'opacity-60'
              }`}
            >
              <History className="w-5 h-5" /> Riwayat
            </button>
          </nav>
        </>
      )}
    </div>
  );
}
