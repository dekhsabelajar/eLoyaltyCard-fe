'use client';

import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Gift,
  History,
  ImagePlus,
  Loader2,
  LogOut,
  Moon,
  Phone,
  QrCode,
  RotateCcw,
  Store,
  Sun,
} from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CrispQrCode } from '@/components/CrispQrCode';
import { LuxuryNotice } from '@/components/LuxuryNotice';
import { useTheme } from '@/components/Providers';
import { QrCameraScanner } from '@/components/QrCameraScanner';
import { apiFetch } from '@/lib/api';
import { parseCustomerQr } from '@/lib/qr';
import { decodeQrFromImageFile } from '@/lib/qrDecodeImage';

interface Branch {
  id: string;
  name: string;
}

interface MenuItem {
  id: string;
  name: string;
  is_default: boolean;
}

interface RewardItem {
  id: string;
  title: string;
  stamps_required: number;
  description?: string;
}

interface TxItem {
  id: string;
  type: 'STAMP' | 'REDEEM';
  stamps_delta: number;
  is_undone: boolean;
  can_undo: boolean;
  created_at: string;
  customers?: { whatsapp_number: string; name?: string | null };
  menus?: { name: string } | null;
  rewards?: { title: string } | null;
}

interface Customer {
  id: string;
  whatsapp_number: string;
  name?: string | null;
  current_stamps: number;
}

export default function CashierPwaPage() {
  const { dark, toggleTheme } = useTheme();
  const [token, setToken] = useState<string | null>(null);
  const [cashierInfo, setCashierInfo] = useState<{
    cashierName: string;
    branchName: string;
    businessName: string;
    businessSlug?: string;
  } | null>(null);

  // Login states
  const [slug, setSlug] = useState('kopi-senja');
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [searchingBranches, setSearchingBranches] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);

  // Context states
  const [contextLoading, setContextLoading] = useState(false);
  const [businessSlug, setBusinessSlug] = useState('');
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [selectedMenuId, setSelectedMenuId] = useState('');
  const [rewards, setRewards] = useState<RewardItem[]>([]);
  const [transactions, setTransactions] = useState<TxItem[]>([]);

  // Operational states
  const [tab, setTab] = useState<'scan' | 'redeem' | 'table-qr' | 'history'>('scan');
  const [scanning, setScanning] = useState(false);
  const [manualWa, setManualWa] = useState('');
  const [stamping, setStamping] = useState(false);
  const [undoingId, setUndoingId] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [lastUndoTx, setLastUndoTx] = useState<{ id: string; label: string } | null>(null);
  const [redeemCustomer, setRedeemCustomer] = useState<Customer | null>(null);
  const [redeemWa, setRedeemWa] = useState('');
  const [origin, setOrigin] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const loadContext = useCallback(async (authToken: string) => {
    setContextLoading(true);
    try {
      const res = await apiFetch<{
        business: { name: string; slug: string };
        menus: MenuItem[];
        rewards: RewardItem[];
        transactions: TxItem[];
      }>('/cashier/context', { token: authToken });
      setBusinessSlug(res.business?.slug || '');
      setMenus(res.menus);
      setRewards(res.rewards);
      setTransactions(res.transactions);
      const def = res.menus.find((m) => m.is_default) || res.menus[0];
      if (def) setSelectedMenuId((prev) => prev || def.id);
    } finally {
      setContextLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('eloyalty_cashier_token');
    const savedInfo = localStorage.getItem('eloyalty_cashier_info');
    if (saved && savedInfo) {
      const parsed = JSON.parse(savedInfo);
      setToken(saved);
      setCashierInfo(parsed);
      if (parsed.businessSlug) setBusinessSlug(parsed.businessSlug);
      loadContext(saved).catch(() => {
        localStorage.removeItem('eloyalty_cashier_token');
        setToken(null);
      });
    }
  }, [loadContext]);

  const fetchBranches = async () => {
    if (!slug.trim()) return;
    setLoginError('');
    setSearchingBranches(true);
    try {
      const res = await apiFetch<{ business: { name: string }; branches: Branch[] }>(
        `/auth/cashier/branches/${slug.trim()}`
      );
      setBranches(res.branches);
      if (res.branches[0]) setSelectedBranch(res.branches[0].id);
    } catch (e: any) {
      setBranches([]);
      setLoginError(e.message);
    } finally {
      setSearchingBranches(false);
    }
  };

  const handlePinLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await apiFetch<{
        token: string;
        cashier: { name: string };
        branch: { name: string };
        business: { name: string; slug: string };
      }>('/auth/cashier/login', {
        method: 'POST',
        body: JSON.stringify({ slug: slug.trim(), branch_id: selectedBranch, pin }),
      });
      const info = {
        cashierName: res.cashier.name,
        branchName: res.branch.name,
        businessName: res.business.name,
        businessSlug: res.business.slug,
      };
      localStorage.setItem('eloyalty_cashier_token', res.token);
      localStorage.setItem('eloyalty_cashier_info', JSON.stringify(info));
      setToken(res.token);
      setCashierInfo(info);
      setBusinessSlug(res.business.slug);
      await loadContext(res.token);
    } catch (err: any) {
      setLoginError(err.message || 'Login gagal');
    } finally {
      setLoggingIn(false);
    }
  };

  const submitStamp = useCallback(
    async (payload: { customer_id?: string; whatsapp_number?: string }) => {
      if (!token) return;
      setFeedback(null);
      setStamping(true);
      try {
        const res = await apiFetch<{ transaction: TxItem; customer: Customer }>('/cashier/stamps', {
          method: 'POST',
          token,
          body: JSON.stringify({ ...payload, menu_id: selectedMenuId || undefined }),
        });
        setFeedback({
          type: 'success',
          text: `Stamp +1 berhasil untuk +${res.customer.whatsapp_number} (Total: ${res.customer.current_stamps})`,
        });
        setLastUndoTx({
          id: res.transaction.id,
          label: `+${res.customer.whatsapp_number}`,
        });
        setManualWa('');
        await loadContext(token);
      } catch (err: any) {
        setFeedback({ type: 'error', text: err.message });
      } finally {
        setStamping(false);
      }
    },
    [token, selectedMenuId, loadContext]
  );

  const handleDecodedStamp = useCallback(
    async (decodedText: string) => {
      const parsed = parseCustomerQr(decodedText);
      if (parsed.error) {
        setFeedback({ type: 'error', text: parsed.error });
        return;
      }
      await submitStamp({
        customer_id: parsed.customer_id,
        whatsapp_number: parsed.whatsapp_number,
      });
    },
    [submitStamp]
  );

  const handleDecodedRedeem = useCallback(
    async (decodedText: string) => {
      if (!token) return;
      const parsed = parseCustomerQr(decodedText);
      if (parsed.error) {
        setFeedback({ type: 'error', text: parsed.error });
        return;
      }
      const query = parsed.customer_id
        ? `customer_id=${encodeURIComponent(parsed.customer_id)}`
        : `whatsapp_number=${encodeURIComponent(parsed.whatsapp_number!)}`;
      setFeedback(null);
      setLookupLoading(true);
      try {
        const res = await apiFetch<{ customer: Customer }>(`/cashier/customer-lookup?${query}`, { token });
        setRedeemCustomer(res.customer);
      } catch (err: any) {
        setFeedback({ type: 'error', text: err.message });
      } finally {
        setLookupLoading(false);
      }
    },
    [token]
  );

  const handlePhotoQr = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStamping(true);
    try {
      const decodedText = await decodeQrFromImageFile(file);
      await handleDecodedStamp(decodedText);
    } catch {
      setFeedback({ type: 'error', text: 'QR tidak terbaca dari foto. Gunakan input nomor WA.' });
    } finally {
      setStamping(false);
      e.target.value = '';
    }
  };

  const handleUndo = async (txId: string) => {
    if (!token) return;
    setUndoingId(txId);
    try {
      await apiFetch(`/cashier/stamps/${txId}/undo`, { method: 'POST', token });
      setFeedback({ type: 'success', text: 'Stamp berhasil di-undo!' });
      setLastUndoTx((prev) => (prev?.id === txId ? null : prev));
      await loadContext(token);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setUndoingId(null);
    }
  };

  const handleLookupRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !redeemWa) return;
    setFeedback(null);
    setLookupLoading(true);
    try {
      const res = await apiFetch<{ customer: Customer }>(
        `/cashier/customer-lookup?whatsapp_number=${encodeURIComponent(redeemWa)}`,
        { token }
      );
      setRedeemCustomer(res.customer);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLookupLoading(false);
    }
  };

  const handleRedeem = async (rewardId: string) => {
    if (!token || !redeemCustomer) return;
    setRedeemingId(rewardId);
    try {
      const res = await apiFetch<{ customer: Customer; reward: RewardItem }>('/cashier/redeem', {
        method: 'POST',
        token,
        body: JSON.stringify({ customer_id: redeemCustomer.id, reward_id: rewardId }),
      });
      setRedeemCustomer(res.customer);
      setFeedback({
        type: 'success',
        text: `Berhasil tukar hadiah "${res.reward.title}"! Sisa stamp: ${res.customer.current_stamps}`,
      });
      await loadContext(token);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setRedeemingId(null);
    }
  };

  const customerPortalUrl = `${origin}/c/${businessSlug || cashierInfo?.businessSlug || slug}`;

  const handleCopyCustomerUrl = () => {
    navigator.clipboard.writeText(customerPortalUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 max-w-md mx-auto">
        <div className="w-full rounded-3xl p-6 bg-[#E8DCC8]/60 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="p-2 rounded-xl border border-[#C6A75E]/30 bg-white/60 dark:bg-[#121826]"
              aria-label="Kembali ke Beranda"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="text-center">
              <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-semibold">PWA Kasir</p>
              <h1 className="text-xl font-bold mt-0.5">Login PIN 6 Digit</h1>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-[#C6A75E]/30 bg-white/60 dark:bg-[#121826]"
              aria-label="Toggle Theme"
            >
              {dark ? <Sun className="w-4 h-4 text-[#C6A75E]" /> : <Moon className="w-4 h-4 text-[#1F2A44]" />}
            </button>
          </div>
          {loginError && <LuxuryNotice variant="error" message={loginError} onDismiss={() => setLoginError('')} />}

          <div className="flex gap-2">
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="Slug usaha"
              className="flex-1 px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
            />
            <button
              type="button"
              disabled={searchingBranches}
              onClick={fetchBranches}
              className="px-4 py-2.5 rounded-2xl bg-[#1F2A44] dark:bg-[#121826] border border-[#C6A75E]/40 text-[#E8DCC8] text-xs font-bold hover:border-[#C6A75E] transition disabled:opacity-60 flex items-center gap-1.5"
            >
              {searchingBranches && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {searchingBranches ? 'Mencari...' : 'Cari Cabang'}
            </button>
          </div>

          {searchingBranches && (
            <div className="space-y-2 animate-pulse">
              <div className="h-11 rounded-2xl bg-white/40 dark:bg-[#121826]/60" />
              <div className="h-12 rounded-2xl bg-white/40 dark:bg-[#121826]/60" />
            </div>
          )}

          {!searchingBranches && branches.length > 0 && (
            <form onSubmit={handlePinLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Pilih Cabang</label>
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">PIN Kasir (6 Digit)</label>
                <div className="relative">
                  <input
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="••••••"
                    className="w-full px-11 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 text-center text-2xl tracking-[0.45em] font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl opacity-70 hover:opacity-100"
                    aria-label={showPin ? 'Sembunyikan PIN' : 'Lihat PIN'}
                  >
                    {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3.5 rounded-2xl gold-shimmer text-[#121826] font-bold shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loggingIn && <Loader2 className="w-4 h-4 animate-spin" />}
                {loggingIn ? 'Memverifikasi PIN...' : 'Masuk Kasir'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-10 max-w-md md:max-w-3xl lg:max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5">
      <header className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <p className="text-xs text-[#C6A75E] font-semibold">
            {cashierInfo?.businessName} • {cashierInfo?.branchName}
          </p>
          <h1 className="font-bold text-lg">Kasir: {cashierInfo?.cashierName}</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 bg-white/70 dark:bg-[#1F2A44] p-1 rounded-2xl border border-[#C6A75E]/25">
            {[
              { id: 'scan', label: 'Scan QR', icon: QrCode },
              { id: 'redeem', label: 'Tukar Hadiah', icon: Gift },
              { id: 'table-qr', label: 'QR Meja', icon: Store },
              { id: 'history', label: 'Riwayat', icon: History },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setScanning(false);
                    setTab(item.id as any);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                    tab === item.id ? 'gold-shimmer text-[#121826]' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {item.label}
                </button>
              );
            })}
          </div>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-[#C6A75E]/30 text-xs"
            aria-label="Toggle Theme"
          >
            {dark ? <Sun className="w-4 h-4 text-[#C6A75E]" /> : <Moon className="w-4 h-4 text-[#1F2A44]" />}
          </button>
          <button
            onClick={() => {
              setScanning(false);
              localStorage.removeItem('eloyalty_cashier_token');
              localStorage.removeItem('eloyalty_cashier_info');
              setPin('');
              setShowPin(false);
              setFeedback(null);
              setLastUndoTx(null);
              setRedeemCustomer(null);
              setToken(null);
            }}
            className="p-2 rounded-xl border border-[#C6A75E]/30 text-xs flex items-center gap-1"
            aria-label="Keluar Kasir"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {feedback && (
        <div className="mb-3">
          <LuxuryNotice
            variant={feedback.type}
            message={feedback.text}
            onDismiss={() => setFeedback(null)}
          />
        </div>
      )}

      {lastUndoTx && (
        <div className="mb-4">
          <LuxuryNotice
            variant="info"
            message={`Stamp terakhir (${lastUndoTx.label}) dapat dibatalkan (maks 5 menit).`}
            action={
              <button
                disabled={undoingId === lastUndoTx.id}
                onClick={() => handleUndo(lastUndoTx.id)}
                className="px-3 py-1 rounded-xl bg-[#3A1B24] text-[#F5DFC6] border border-[#C6A75E]/40 font-bold text-xs flex items-center gap-1 shrink-0 disabled:opacity-50"
              >
                {undoingId === lastUndoTx.id ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <RotateCcw className="w-3 h-3" />
                )}
                Undo
              </button>
            }
          />
        </div>
      )}

      {contextLoading && menus.length === 0 ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-20 rounded-3xl bg-[#E8DCC8]/40 dark:bg-[#1F2A44]" />
          <div className="h-32 rounded-3xl bg-[#E8DCC8]/40 dark:bg-[#1F2A44]" />
          <div className="h-24 rounded-3xl bg-[#E8DCC8]/40 dark:bg-[#1F2A44]" />
        </div>
      ) : (
        <>
          {tab === 'scan' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div className="md:col-span-7 rounded-3xl p-5 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 text-center space-y-3 shadow-sm">
                {scanning ? (
                  <QrCameraScanner
                    elementId="qr-reader"
                    onDecoded={handleDecodedStamp}
                    onClose={() => setScanning(false)}
                    onError={(msg) => setFeedback({ type: 'error', text: msg })}
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      disabled={stamping}
                      onClick={() => {
                        setFeedback(null);
                        setScanning(true);
                      }}
                      className="py-5 sm:py-6 rounded-2xl gold-shimmer text-[#121826] font-bold flex flex-col items-center gap-1.5 shadow-lg disabled:opacity-60"
                    >
                      {stamping ? <Loader2 className="w-6 h-6 animate-spin" /> : <Camera className="w-6 h-6" />}
                      <span className="text-xs">{stamping ? 'Memproses...' : 'Scan QR Live'}</span>
                    </button>
                    <button
                      disabled={stamping}
                      onClick={() => fileInputRef.current?.click()}
                      className="py-5 sm:py-6 rounded-2xl bg-[#1F2A44] dark:bg-[#121826] text-[#E8DCC8] font-bold flex flex-col items-center gap-1.5 border border-[#C6A75E]/40 disabled:opacity-60"
                    >
                      <ImagePlus className="w-6 h-6 text-[#C6A75E]" />
                      <span className="text-xs">Foto / Upload QR</span>
                    </button>
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoQr} />
                  </div>
                )}
              </div>

              <div className="md:col-span-5 space-y-4">
                <div className="rounded-3xl p-4 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 shadow-sm">
                  <label className="block text-xs font-semibold mb-1.5">Menu / Layanan (Auto-Stamp)</label>
                  <select
                    value={selectedMenuId}
                    onChange={(e) => setSelectedMenuId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
                  >
                    {menus.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} {m.is_default ? '(Default)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (manualWa) submitStamp({ whatsapp_number: manualWa });
                  }}
                  className="rounded-3xl p-4 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-2.5 shadow-sm"
                >
                  <label className="text-xs font-semibold flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#C6A75E]" /> Fallback Input Nomor WhatsApp
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={manualWa}
                      onChange={(e) => setManualWa(e.target.value)}
                      placeholder="081234567890"
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={stamping || !manualWa.trim()}
                      className="px-4 py-2.5 rounded-2xl gold-shimmer text-[#121826] font-bold text-xs disabled:opacity-60 flex items-center gap-1.5 shrink-0"
                    >
                      {stamping && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      {stamping ? 'Menyimpan...' : '+1 Stamp'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {tab === 'redeem' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div className="md:col-span-5 space-y-4">
                <div className="rounded-3xl p-4 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-3 text-center shadow-sm">
                  {scanning ? (
                    <QrCameraScanner
                      elementId="qr-reader-redeem"
                      onDecoded={handleDecodedRedeem}
                      onClose={() => setScanning(false)}
                      onError={(msg) => setFeedback({ type: 'error', text: msg })}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        setScanning(true);
                      }}
                      className="w-full py-3 rounded-2xl gold-shimmer text-[#121826] font-bold text-xs flex items-center justify-center gap-2 shadow"
                    >
                      <Camera className="w-4 h-4" /> Scan QR Pelanggan untuk Tukar Hadiah
                    </button>
                  )}
                </div>

                <form
                  onSubmit={handleLookupRedeem}
                  className="rounded-3xl p-4 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-2.5 shadow-sm"
                >
                  <label className="block text-xs font-semibold">Atau Cari Pelanggan (Nomor WA)</label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={redeemWa}
                      onChange={(e) => setRedeemWa(e.target.value)}
                      placeholder="081234567890"
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={lookupLoading}
                      className="px-4 py-2.5 rounded-2xl bg-[#1F2A44] dark:bg-[#121826] border border-[#C6A75E]/40 text-[#C6A75E] font-bold text-xs disabled:opacity-60 flex items-center gap-1.5"
                    >
                      {lookupLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      {lookupLoading ? 'Mencari...' : 'Cek'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="md:col-span-7">
                {lookupLoading && (
                  <div className="rounded-3xl p-4 bg-[#E8DCC8]/40 dark:bg-[#1F2A44] animate-pulse space-y-2">
                    <div className="h-4 w-32 bg-white/40 dark:bg-[#121826] rounded" />
                    <div className="h-14 bg-white/40 dark:bg-[#121826] rounded-2xl" />
                  </div>
                )}

                {!lookupLoading && !redeemCustomer && (
                  <div className="hidden md:flex flex-col items-center justify-center rounded-3xl p-10 bg-white/50 dark:bg-[#1F2A44]/60 border border-dashed border-[#C6A75E]/35 text-center">
                    <Gift className="w-8 h-8 text-[#C6A75E] mb-2 opacity-80" />
                    <p className="font-bold text-sm">Siap Memproses Penukaran Hadiah</p>
                    <p className="text-xs opacity-70 mt-1">
                      Scan QR pelanggan atau masukkan nomor WA di sebelah kiri untuk melihat saldo stamp.
                    </p>
                  </div>
                )}

                {!lookupLoading && redeemCustomer && (
                  <div className="rounded-3xl p-5 bg-[#E8DCC8]/70 dark:bg-[#1F2A44] border border-[#C6A75E]/30">
                    <p className="text-xs opacity-70">
                      Pelanggan: {redeemCustomer.name ? `${redeemCustomer.name} (` : ''}+
                      {redeemCustomer.whatsapp_number}
                      {redeemCustomer.name ? ')' : ''}
                    </p>
                    <p className="text-xl font-bold text-[#C6A75E] mb-3">Saldo Stamp: {redeemCustomer.current_stamps}</p>
                    <div className="space-y-2">
                      {rewards.map((r) => {
                        const eligible = redeemCustomer.current_stamps >= r.stamps_required;
                        const isRedeeming = redeemingId === r.id;
                        return (
                          <div
                            key={r.id}
                            className="p-3 rounded-2xl bg-white/80 dark:bg-[#121826] flex items-center justify-between gap-2"
                          >
                            <div>
                              <p className="font-bold text-sm">{r.title}</p>
                              <p className="text-xs opacity-70">{r.stamps_required} Stamp</p>
                            </div>
                            <button
                              disabled={!eligible || isRedeeming}
                              onClick={() => handleRedeem(r.id)}
                              className="px-3.5 py-2 rounded-xl gold-shimmer text-[#121826] font-bold text-xs disabled:opacity-30 flex items-center gap-1"
                            >
                              {isRedeeming ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              )}
                              {isRedeeming ? 'Memproses...' : 'Tukar'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'table-qr' && (
            <div className="max-w-md mx-auto rounded-3xl p-6 bg-white/85 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-xl text-center space-y-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-semibold">QR Meja Pelanggan</p>
                <h2 className="text-lg font-bold mt-1">{cashierInfo?.businessName}</h2>
                <p className="text-xs opacity-75 mt-1">
                  Minta pelanggan scan QR ini dengan kamera HP untuk langsung membuka kartu stamp toko ini.
                </p>
              </div>
              <div className="flex justify-center">
                <CrispQrCode
                  value={customerPortalUrl}
                  size={208}
                  downloadFileName={`qr-meja-${cashierInfo?.businessSlug || 'toko'}.png`}
                  downloadTitle={cashierInfo?.businessName || 'E-Loyalty Card'}
                />
              </div>
              <div className="p-3 rounded-2xl bg-[#E8DCC8]/50 dark:bg-[#121826] text-xs font-mono break-all">
                {customerPortalUrl}
              </div>
              <button
                type="button"
                onClick={handleCopyCustomerUrl}
                className="w-full py-3 rounded-2xl gold-shimmer text-[#121826] font-bold text-xs flex items-center justify-center gap-2 shadow"
              >
                {copiedUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedUrl ? 'Link Tersalin!' : 'Salin Link Kartu Pelanggan'}
              </button>
            </div>
          )}

          {tab === 'history' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {transactions.length === 0 ? (
                <p className="md:col-span-2 text-sm opacity-70 text-center py-8">Belum ada riwayat transaksi.</p>
              ) : (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className={`rounded-2xl p-3.5 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/20 flex items-center justify-between gap-2 ${
                      tx.is_undone ? 'opacity-50 line-through' : ''
                    }`}
                  >
                    <div>
                      <p className="font-bold text-xs">
                        +{tx.customers?.whatsapp_number} •{' '}
                        {tx.type === 'STAMP' ? tx.menus?.name || 'Stamp' : tx.rewards?.title || 'Redeem'}
                      </p>
                      <p className="text-[11px] opacity-65">{new Date(tx.created_at).toLocaleString('id-ID')}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {tx.is_undone && (
                        <span className="px-2 py-0.5 rounded-lg bg-gray-500/20 text-[10px] font-bold">DI-UNDO</span>
                      )}
                      <span className="font-bold text-sm text-[#C6A75E]">
                        {tx.stamps_delta > 0 ? `+${tx.stamps_delta}` : tx.stamps_delta}
                      </span>
                      {tx.can_undo && !tx.is_undone && (
                        <button
                          disabled={undoingId === tx.id}
                          onClick={() => handleUndo(tx.id)}
                          className="px-2.5 py-1 rounded-xl bg-red-500/15 text-red-500 text-xs font-bold flex items-center gap-1 disabled:opacity-50"
                        >
                          {undoingId === tx.id && <Loader2 className="w-3 h-3 animate-spin" />}
                          Undo
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

      <nav className="md:hidden fixed bottom-3 left-3 right-3 max-w-md mx-auto bg-white/95 dark:bg-[#1F2A44]/95 backdrop-blur-md border border-[#C6A75E]/30 rounded-2xl shadow-xl px-4 py-2.5 flex justify-around">
        <button
          onClick={() => {
            setScanning(false);
            setTab('scan');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            tab === 'scan' ? 'text-[#C6A75E]' : 'opacity-60'
          }`}
        >
          <QrCode className="w-5 h-5" /> Scan QR
        </button>
        <button
          onClick={() => {
            setScanning(false);
            setTab('redeem');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            tab === 'redeem' ? 'text-[#C6A75E]' : 'opacity-60'
          }`}
        >
          <Gift className="w-5 h-5" /> Tukar Hadiah
        </button>
        <button
          onClick={() => {
            setScanning(false);
            setTab('table-qr');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            tab === 'table-qr' ? 'text-[#C6A75E]' : 'opacity-60'
          }`}
        >
          <Store className="w-5 h-5" /> QR Meja
        </button>
        <button
          onClick={() => {
            setScanning(false);
            setTab('history');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            tab === 'history' ? 'text-[#C6A75E]' : 'opacity-60'
          }`}
        >
          <History className="w-5 h-5" /> Riwayat
        </button>
      </nav>
    </div>
  );
}
