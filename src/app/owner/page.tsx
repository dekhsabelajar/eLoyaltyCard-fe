'use client';

import {
  Archive,
  ArrowLeft,
  Award,
  BarChart3,
  Building2,
  Check,
  Copy,
  CreditCard,
  Crown,
  Download,
  Eye,
  EyeOff,
  Gift,
  Loader2,
  LogOut,
  MessageCircle,
  Moon,
  Palette,
  Pencil,
  Plus,
  QrCode,
  Save,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { CrispQrCode } from '@/components/CrispQrCode';
import { LuxuryCard } from '@/components/LuxuryCard';
import { LuxuryNotice, NoticeVariant } from '@/components/LuxuryNotice';
import { useTheme } from '@/components/Providers';
import { API_URL, apiFetch } from '@/lib/api';

interface Template {
  type: string;
  label: string;
  stampIcon: string;
  defaultMenu: string;
}

interface Business {
  id: string;
  name: string;
  slug: string;
  template_type: string;
  logo_url?: string | null;
  plan_type?: 'free' | 'starter' | 'pro';
  stamp_quota?: number;
  stamps_used?: number;
  card_config: {
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
    stampIcon?: string;
    maxStamps?: number;
    cooldownSeconds?: number;
    inactiveDaysThreshold?: number;
    waGreetingTemplate?: string;
  };
}

interface PricingPlan {
  code: 'free' | 'starter' | 'pro';
  name: string;
  stamps: number;
  priceIdr: number;
  popular?: boolean;
  description: string;
  features: string[];
}

export default function OwnerDashboardPage() {
  const { dark, toggleTheme } = useTheme();
  const [token, setToken] = useState<string | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [initializing, setInitializing] = useState(true);
  const [origin, setOrigin] = useState('');

  // Auth states
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Onboarding states
  const [obName, setObName] = useState('');
  const [obSlug, setObSlug] = useState('');
  const [obTemplate, setObTemplate] = useState('cafe');
  const [obBranch, setObBranch] = useState('Cabang Utama');
  const [obCashierName, setObCashierName] = useState('Kasir 1');
  const [obCashierPin, setObCashierPin] = useState('123456');
  const [showObPin, setShowObPin] = useState(true);
  const [onboardingLoading, setOnboardingLoading] = useState(false);

  // Dashboard states
  const [tab, setTab] = useState<
    'analytics' | 'retention' | 'customize' | 'rewards' | 'branches' | 'qr-meja' | 'plans' | 'export'
  >('analytics');
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [analytics, setAnalytics] = useState<any>(null);
  const [customersList, setCustomersList] = useState<any[]>([]);
  const [customerSummary, setCustomerSummary] = useState<{
    total: number;
    needGreeting3d: number;
    needGreeting7d: number;
    needGreeting30d: number;
  }>({ total: 0, needGreeting3d: 0, needGreeting7d: 0, needGreeting30d: 0 });
  const [customerFilter, setCustomerFilter] = useState<'all' | '3d' | '7d' | '30d'>('all');
  const [customerSearch, setCustomerSearch] = useState('');
  const [copiedPhoneId, setCopiedPhoneId] = useState<string | null>(null);
  const [rewards, setRewards] = useState<any[]>([]);
  const [menus, setMenus] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [cashiers, setCashiers] = useState<any[]>([]);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [planUsage, setPlanUsage] = useState<{
    plan_type: string;
    stamp_quota: number;
    stamps_used: number;
    remaining: number;
  } | null>(null);
  const [planOrders, setPlanOrders] = useState<any[]>([]);
  const [notice, setNotice] = useState<{ variant: NoticeVariant; text: string } | null>(null);

  // Bulk card customization states
  const [pendingLogoFile, setPendingLogoFile] = useState<File | null>(null);
  const [pendingLogoPreview, setPendingLogoPreview] = useState<string | null>(null);
  const [hasUnsavedCardChanges, setHasUnsavedCardChanges] = useState(false);

  // Action loading states
  const [savingBulk, setSavingBulk] = useState(false);
  const [orderingPlan, setOrderingPlan] = useState<string | null>(null);
  const [paymentNote, setPaymentNote] = useState('');
  const [addingReward, setAddingReward] = useState(false);
  const [addingMenu, setAddingMenu] = useState(false);
  const [addingBranch, setAddingBranch] = useState(false);
  const [addingCashier, setAddingCashier] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [downloadingExcel, setDownloadingExcel] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [copiedQrUrl, setCopiedQrUrl] = useState(false);

  // Form states
  const [newRewardTitle, setNewRewardTitle] = useState('');
  const [newRewardStamps, setNewRewardStamps] = useState(5);
  const [editingRewardId, setEditingRewardId] = useState<string | null>(null);
  const [editRewardTitle, setEditRewardTitle] = useState('');
  const [editRewardStamps, setEditRewardStamps] = useState(5);
  const [savingReward, setSavingReward] = useState(false);
  const [newMenuName, setNewMenuName] = useState('');
  const [newBranchName, setNewBranchName] = useState('');
  const [newCashierName, setNewCashierName] = useState('');
  const [newCashierBranch, setNewCashierBranch] = useState('');
  const [newCashierPin, setNewCashierPin] = useState('');
  const [showNewCashierPin, setShowNewCashierPin] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const showNotice = (text: string, variant: NoticeVariant = 'success') => {
    setNotice({ variant, text });
    setTimeout(() => setNotice(null), 4500);
  };

  const loadAll = useCallback(async (authToken: string) => {
    setDashboardLoading(true);
    try {
      const bizRes = await apiFetch<{ business: Business }>('/owner/business', { token: authToken });
      setBusiness(bizRes.business);

      const [anaRes, custRes, rewRes, menRes, brRes, casRes, planRes] = await Promise.all([
        apiFetch('/owner/analytics', { token: authToken }),
        apiFetch<{
          customers: any[];
          summary: { total: number; needGreeting3d: number; needGreeting7d: number; needGreeting30d: number };
        }>('/owner/customers', { token: authToken }),
        apiFetch<{ rewards: any[] }>('/owner/rewards', { token: authToken }),
        apiFetch<{ menus: any[] }>('/owner/menus', { token: authToken }),
        apiFetch<{ branches: any[] }>('/owner/branches', { token: authToken }),
        apiFetch<{ cashiers: any[] }>('/owner/cashiers', { token: authToken }),
        apiFetch<{
          plans: PricingPlan[];
          current: { plan_type: string; stamp_quota: number; stamps_used: number; remaining: number };
          orders: any[];
        }>('/owner/plans', { token: authToken }),
      ]);

      setAnalytics(anaRes);
      setCustomersList(custRes.customers ?? []);
      setCustomerSummary(
        custRes.summary ?? { total: custRes.customers?.length ?? 0, needGreeting3d: 0, needGreeting7d: 0, needGreeting30d: 0 }
      );
      setRewards(rewRes.rewards);
      setMenus(menRes.menus);
      setBranches(brRes.branches);
      setCashiers(casRes.cashiers);
      setPlans(planRes.plans);
      setPlanUsage(planRes.current);
      setPlanOrders(planRes.orders);
      if (brRes.branches[0]) setNewCashierBranch((prev) => prev || brRes.branches[0].id);
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    apiFetch<{ templates: Template[] }>('/owner/templates')
      .then((res) => setTemplates(res.templates))
      .catch(() => {});

    const saved = localStorage.getItem('eloyalty_owner_token');
    if (saved) {
      setToken(saved);
      loadAll(saved)
        .catch(() => {
          // Might be registered without business yet
        })
        .finally(() => setInitializing(false));
    } else {
      setInitializing(false);
    }
  }, [loadAll]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = authMode === 'login' ? '/auth/owner/login' : '/auth/owner/register';
      const res = await apiFetch<{ token: string; business: Business | null }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('eloyalty_owner_token', res.token);
      setToken(res.token);
      setBusiness(res.business);
      if (res.business) await loadAll(res.token);
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setOnboardingLoading(true);
    try {
      const res = await apiFetch<{ business: Business; token: string }>('/owner/business/onboarding', {
        method: 'POST',
        token,
        body: JSON.stringify({
          name: obName,
          slug: obSlug,
          template_type: obTemplate,
          branch_name: obBranch,
          cashier_name: obCashierName,
          cashier_pin: obCashierPin,
        }),
      });
      localStorage.setItem('eloyalty_owner_token', res.token);
      setToken(res.token);
      setBusiness(res.business);
      await loadAll(res.token);
      showNotice('Usaha berhasil dibuat dengan kuota gratis 30x stamp!', 'success');
    } catch (err: any) {
      showNotice(err.message, 'error');
    } finally {
      setOnboardingLoading(false);
    }
  };

  const handleSelectLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (pendingLogoPreview) URL.revokeObjectURL(pendingLogoPreview);
    setPendingLogoFile(file);
    setPendingLogoPreview(URL.createObjectURL(file));
    setHasUnsavedCardChanges(true);
  };

  const handleBulkSaveCard = async () => {
    if (!token || !business) return;
    setSavingBulk(true);
    try {
      let latestLogoUrl = business.logo_url;
      if (pendingLogoFile) {
        const fd = new FormData();
        fd.append('logo', pendingLogoFile);
        const logoRes = await apiFetch<{ logo_url: string }>('/owner/business/logo', {
          method: 'POST',
          token,
          body: fd,
        });
        latestLogoUrl = logoRes.logo_url;
      }

      const res = await apiFetch<{ business: Business }>('/owner/business', {
        method: 'PATCH',
        token,
        body: JSON.stringify({
          name: business.name,
          logo_url: latestLogoUrl,
          card_config: business.card_config,
        }),
      });
      setBusiness(res.business);
      setPendingLogoFile(null);
      if (pendingLogoPreview) {
        URL.revokeObjectURL(pendingLogoPreview);
        setPendingLogoPreview(null);
      }
      setHasUnsavedCardChanges(false);
      showNotice('Seluruh perubahan desain kartu & aturan berhasil disimpan sekaligus!', 'success');
    } catch (err: any) {
      showNotice(err.message, 'error');
    } finally {
      setSavingBulk(false);
    }
  };

  const handleOrderPlan = async (planCode: 'starter' | 'pro') => {
    if (!token) return;
    setOrderingPlan(planCode);
    try {
      await apiFetch('/owner/plans/order', {
        method: 'POST',
        token,
        body: JSON.stringify({ plan_code: planCode, payment_note: paymentNote }),
      });
      setPaymentNote('');
      await loadAll(token);
      showNotice('Pengajuan upgrade paket berhasil dikirim! Menunggu persetujuan Admin.', 'success');
    } catch (err: any) {
      showNotice(err.message, 'error');
    } finally {
      setOrderingPlan(null);
    }
  };

  const downloadExcel = async () => {
    if (!token) return;
    setDownloadingExcel(true);
    try {
      const res = await fetch(`${API_URL}/owner/export/excel`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `eloyaltycard-${business?.slug || 'report'}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      showNotice('Laporan Excel (.xlsx) berhasil diunduh.', 'success');
    } finally {
      setDownloadingExcel(false);
    }
  };

  if (initializing) {
    return (
      <div className="min-h-screen max-w-6xl mx-auto px-4 py-6 space-y-6 animate-pulse">
        <div className="h-14 w-64 rounded-2xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-28 rounded-3xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
          <div className="h-28 rounded-3xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
          <div className="h-28 rounded-3xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 max-w-md mx-auto">
        <form
          onSubmit={handleAuth}
          className="w-full rounded-3xl p-7 bg-[#E8DCC8]/60 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-xl space-y-4"
        >
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="p-2 rounded-xl border border-[#C6A75E]/30 bg-white/60 dark:bg-[#121826]"
              aria-label="Kembali ke Beranda"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="text-center">
              <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-semibold">Owner Portal</p>
              <h1 className="text-xl font-bold mt-0.5">
                {authMode === 'login' ? 'Masuk Dashboard' : 'Daftar Pemilik Usaha'}
              </h1>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-[#C6A75E]/30 bg-white/60 dark:bg-[#121826]"
              aria-label="Toggle Theme"
            >
              {dark ? <Sun className="w-4 h-4 text-[#C6A75E]" /> : <Moon className="w-4 h-4 text-[#1F2A44]" />}
            </button>
          </div>
          {authError && <LuxuryNotice variant="error" message={authError} onDismiss={() => setAuthError('')} />}
          <div>
            <label className="block text-xs font-semibold mb-1">Email Usaha</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@usahaanda.com"
              className="w-full px-4 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-4 pr-11 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl opacity-70 hover:opacity-100"
                aria-label={showPassword ? 'Sembunyikan Password' : 'Lihat Password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-3.5 rounded-2xl gold-shimmer text-[#121826] font-bold shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {authLoading ? 'Memproses...' : authMode === 'login' ? 'Masuk' : 'Daftar Sekarang'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthError('');
              setAuthMode(authMode === 'login' ? 'register' : 'login');
            }}
            className="w-full text-xs underline opacity-75"
          >
            {authMode === 'login' ? 'Belum punya akun? Daftar di sini' : 'Sudah punya akun? Masuk'}
          </button>
        </form>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 max-w-3xl mx-auto">
        <form
          onSubmit={handleOnboarding}
          className="rounded-3xl p-6 sm:p-8 bg-white/85 dark:bg-[#1F2A44] border border-[#C6A75E]/35 shadow-2xl space-y-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#C6A75E]/20 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C6A75E]/15 text-[#C6A75E] text-[11px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" /> Setup Awal Usaha • Bonus 30 Stamp Gratis
              </span>
              <h1 className="text-2xl font-bold mt-2">Siapkan Kartu Loyalitas Bisnis Anda</h1>
              <p className="text-xs opacity-75 mt-1">
                Lengkapi 3 langkah singkat di bawah ini untuk langsung mengaktifkan kartu digital &amp; PWA Kasir.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/"
                className="p-2 rounded-xl border border-[#C6A75E]/30 bg-white/60 dark:bg-[#121826]"
                aria-label="Kembali ke Beranda"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-xl border border-[#C6A75E]/30 bg-white/60 dark:bg-[#121826]"
                aria-label="Toggle Theme"
              >
                {dark ? <Sun className="w-4 h-4 text-[#C6A75E]" /> : <Moon className="w-4 h-4 text-[#1F2A44]" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem('eloyalty_owner_token');
                  setToken(null);
                  setBusiness(null);
                }}
                className="px-3 py-2 rounded-xl border border-[#C6A75E]/30 bg-white/60 dark:bg-[#121826] text-xs font-semibold flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" /> Keluar
              </button>
            </div>
          </div>

          {notice && <LuxuryNotice variant={notice.variant} message={notice.text} onDismiss={() => setNotice(null)} />}

          {/* Step 1: Template */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full gold-shimmer text-[#121826] text-xs font-extrabold flex items-center justify-center">
                1
              </span>
              <h2 className="font-bold text-sm">Pilih Kategori Usaha (Otomatis Mengisi Menu &amp; Hadiah)</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {templates.map((t) => (
                <button
                  type="button"
                  key={t.type}
                  onClick={() => setObTemplate(t.type)}
                  className={`p-3.5 rounded-2xl border text-left text-xs font-bold transition ${
                    obTemplate === t.type
                      ? 'gold-shimmer text-[#121826] border-[#C6A75E] shadow-md'
                      : 'bg-[#E8DCC8]/35 dark:bg-[#121826] border-[#C6A75E]/25 hover:border-[#C6A75E]'
                  }`}
                >
                  <p>{t.label}</p>
                  <p className={`text-[10px] font-normal mt-0.5 ${obTemplate === t.type ? 'text-[#121826]/75' : 'opacity-65'}`}>
                    {t.defaultMenu}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Identitas Usaha */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full gold-shimmer text-[#121826] text-xs font-extrabold flex items-center justify-center">
                2
              </span>
              <h2 className="font-bold text-sm">Identitas Usaha</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Nama Usaha *</label>
                <input
                  required
                  value={obName}
                  onChange={(e) => {
                    setObName(e.target.value);
                    setObSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
                  }}
                  placeholder="Contoh: Kopi Senja"
                  className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#121826] border border-[#C6A75E]/35 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Slug URL Kartu *</label>
                <input
                  required
                  value={obSlug}
                  onChange={(e) => setObSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder="kopi-senja"
                  className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#121826] border border-[#C6A75E]/35 text-sm font-mono"
                />
                <p className="text-[11px] opacity-65 mt-1">
                  Link QR Meja: <span className="font-mono">/c/{obSlug || 'slug-usaha'}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Step 3: Cabang & Kasir (Spacious on Smartphone, Tablet, & Laptop) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full gold-shimmer text-[#121826] text-xs font-extrabold flex items-center justify-center">
                3
              </span>
              <h2 className="font-bold text-sm">Cabang &amp; Akun Kasir Pertama</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Nama Cabang *</label>
                <input
                  required
                  value={obBranch}
                  onChange={(e) => setObBranch(e.target.value)}
                  placeholder="Cabang Utama"
                  className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#121826] border border-[#C6A75E]/35 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Nama Kasir *</label>
                <input
                  required
                  value={obCashierName}
                  onChange={(e) => setObCashierName(e.target.value)}
                  placeholder="Kasir 1"
                  className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#121826] border border-[#C6A75E]/35 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">PIN Login Kasir (6 Digit) *</label>
                <div className="relative">
                  <input
                    type={showObPin ? 'text' : 'password'}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={6}
                    value={obCashierPin}
                    onChange={(e) => setObCashierPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    className="w-full pl-4 pr-11 py-3 rounded-2xl bg-white dark:bg-[#121826] border border-[#C6A75E]/35 text-base font-mono tracking-[0.3em] font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowObPin((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl opacity-75 hover:opacity-100"
                    aria-label={showObPin ? 'Sembunyikan PIN Kasir' : 'Lihat PIN Kasir'}
                  >
                    {showObPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] opacity-65 mt-1">Dipakai kasir saat masuk di PWA `/cashier`.</p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={onboardingLoading}
            className="w-full py-4 rounded-2xl gold-shimmer text-[#121826] font-bold text-sm shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {onboardingLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {onboardingLoading ? 'Menyiapkan Usaha...' : 'Buat Usaha & Masuk Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  const customerPortalUrl = `${origin}/c/${business.slug}`;

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-semibold">Owner Dashboard</p>
          <div className="flex flex-wrap items-center gap-2.5 mt-0.5">
            <h1 className="text-2xl font-bold">{business.name}</h1>
            {planUsage && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1F2A44] text-[#e7d195] border border-[#C6A75E]/40">
                Kuota: {planUsage.remaining} / {planUsage.stamp_quota} Stamp
              </span>
            )}
          </div>
          <p className="text-xs opacity-70 mt-0.5">
            Link Kartu Pelanggan: <code className="font-bold">/c/{business.slug}</code>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-2xl border border-[#C6A75E]/30 bg-white/60 dark:bg-[#1F2A44]"
            aria-label="Toggle Theme"
          >
            {dark ? <Sun className="w-4 h-4 text-[#C6A75E]" /> : <Moon className="w-4 h-4 text-[#1F2A44]" />}
          </button>
          <button
            onClick={() => {
              localStorage.removeItem('eloyalty_owner_token');
              setPassword('');
              setToken(null);
              setBusiness(null);
            }}
            className="px-3.5 py-2.5 rounded-2xl border border-[#C6A75E]/30 text-xs font-semibold flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </header>

      {notice && (
        <div className="mb-4">
          <LuxuryNotice variant={notice.variant} message={notice.text} onDismiss={() => setNotice(null)} />
        </div>
      )}

      <div className="flex overflow-x-auto sm:flex-wrap gap-2 mb-6 pb-1">
        {[
          { id: 'analytics', label: 'Analitik', icon: BarChart3 },
          {
            id: 'retention',
            label:
              customerSummary.needGreeting3d > 0
                ? `Pelanggan (${customerSummary.total} • ${customerSummary.needGreeting3d} Sapa)`
                : `Pelanggan (${customerSummary.total})`,
            icon: Users,
          },
          { id: 'customize', label: 'Kustomisasi Kartu', icon: Palette },
          { id: 'rewards', label: 'Hadiah & Menu', icon: Gift },
          { id: 'branches', label: 'Cabang & Kasir', icon: Building2 },
          { id: 'qr-meja', label: 'QR Meja', icon: QrCode },
          { id: 'plans', label: 'Paket & Kuota', icon: CreditCard },
          { id: 'export', label: 'Export & Arsip', icon: Download },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as any)}
              className={`shrink-0 px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 border transition ${
                tab === item.id
                  ? 'gold-shimmer text-[#121826] border-[#C6A75E]'
                  : 'bg-white/60 dark:bg-[#1F2A44] border-[#C6A75E]/25'
              }`}
            >
              <Icon className="w-4 h-4" /> {item.label}
            </button>
          );
        })}
      </div>

      {dashboardLoading && !analytics ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-pulse">
          <div className="h-28 rounded-3xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
          <div className="h-28 rounded-3xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
          <div className="h-28 rounded-3xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
        </div>
      ) : (
        <>
          {tab === 'analytics' && analytics && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-3xl p-5 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-sm flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs opacity-70">Total Pelanggan</p>
                    <p className="text-3xl font-bold text-[#C6A75E] mt-1">{analytics.totalCustomers}</p>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-[#C6A75E]/15 border border-[#C6A75E]/30 flex items-center justify-center">
                    <Users className="w-5 h-5 text-[#C6A75E]" />
                  </div>
                </div>
                <div className="rounded-3xl p-5 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-sm flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs opacity-70">Total Stamp Diberikan</p>
                    <p className="text-3xl font-bold text-[#C6A75E] mt-1">{analytics.totalStamps}</p>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-[#C6A75E]/15 border border-[#C6A75E]/30 flex items-center justify-center">
                    <Award className="w-5 h-5 text-[#C6A75E]" />
                  </div>
                </div>
                <div className="rounded-3xl p-5 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-sm flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs opacity-70">Total Penukaran Hadiah</p>
                    <p className="text-3xl font-bold text-[#C6A75E] mt-1">{analytics.totalRedeems}</p>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-[#C6A75E]/15 border border-[#C6A75E]/30 flex items-center justify-center">
                    <Gift className="w-5 h-5 text-[#C6A75E]" />
                  </div>
                </div>
              </div>

              {analytics.dailyChart?.length > 0 && (
                <div className="rounded-3xl p-5 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25">
                  <h3 className="font-bold text-sm mb-3">Aktivitas Stamp &amp; Penukaran Harian</h3>
                  <div className="flex items-end gap-2 h-36 pt-4">
                    {analytics.dailyChart.map((d: any) => {
                      const maxVal = Math.max(...analytics.dailyChart.map((x: any) => x.stamps + x.redeems), 1);
                      const hPct = Math.max(15, Math.round(((d.stamps + d.redeems) / maxVal) * 100));
                      return (
                        <div key={d.date} className="flex-1 h-full flex flex-col items-center justify-end gap-1">
                          <span className="text-[10px] font-bold text-[#C6A75E]">{d.stamps}</span>
                          <div className="w-full flex-1 flex items-end justify-center">
                            <div
                              className="w-full max-w-[32px] rounded-t-xl gold-shimmer"
                              style={{ height: `${hPct}%` }}
                              title={`${d.date}: ${d.stamps} stamp, ${d.redeems} redeem`}
                            />
                          </div>
                          <span className="text-[10px] opacity-65">{d.date.slice(5)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-3xl p-5 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25">
                  <h3 className="font-bold text-sm mb-3">Menu / Layanan Terlaris</h3>
                  {analytics.topMenus.length === 0 ? (
                    <p className="text-xs opacity-60">Belum ada data transaksi.</p>
                  ) : (
                    <div className="space-y-2">
                      {analytics.topMenus.map((m: any) => (
                        <div key={m.name} className="flex justify-between text-xs font-semibold">
                          <span>{m.name}</span>
                          <span className="text-[#C6A75E]">{m.count} stamp</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="rounded-3xl p-5 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25">
                  <h3 className="font-bold text-sm mb-3">Cabang Tersibuk</h3>
                  {analytics.busiestBranches.length === 0 ? (
                    <p className="text-xs opacity-60">Belum ada data cabang.</p>
                  ) : (
                    <div className="space-y-2">
                      {analytics.busiestBranches.map((b: any) => (
                        <div key={b.name} className="flex justify-between text-xs font-semibold">
                          <span>{b.name}</span>
                          <span className="text-[#C6A75E]">{b.count} transaksi</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'retention' && (() => {
            const q = customerSearch.trim().toLowerCase();
            const filteredCustomers = customersList.filter((c) => {
              if (customerFilter === '3d' && (c.days_since_visit ?? 0) < 3) return false;
              if (customerFilter === '7d' && (c.days_since_visit ?? 0) < 7) return false;
              if (customerFilter === '30d' && (c.days_since_visit ?? 0) < 30) return false;
              if (!q) return true;
              const nameMatch = (c.name || '').toLowerCase().includes(q);
              const phoneMatch = String(c.whatsapp_number || '').toLowerCase().includes(q);
              return nameMatch || phoneMatch;
            });

            return (
              <div className="rounded-3xl p-5 sm:p-6 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 space-y-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-lg">Daftar Pelanggan Loyalty &amp; Perlu Disapa</h2>
                    <p className="text-xs opacity-75">
                      Lihat seluruh nomor WhatsApp pelanggan terdaftar, pantau yang belum berkunjung ≥ 3, 7, atau 30 hari, lalu sapa langsung via WhatsApp.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                    <span className="px-3 py-1.5 rounded-xl bg-[#1F2A44] text-[#E8DCC8] border border-[#C6A75E]/40">
                      Total: {customerSummary.total}
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-[#C6A75E]/15 text-[#9A7B36] dark:text-[#e7d195] border border-[#C6A75E]/40">
                      Perlu Disapa (≥ 3 hr): {customerSummary.needGreeting3d}
                    </span>
                  </div>
                </div>

                {/* Filter pills & search */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'all', label: `Semua (${customerSummary.total})` },
                      { id: '3d', label: `Perlu Disapa ≥ 3 Hari (${customerSummary.needGreeting3d})` },
                      { id: '7d', label: `Perlu Disapa ≥ 7 Hari (${customerSummary.needGreeting7d})` },
                      { id: '30d', label: `Perlu Disapa ≥ 30 Hari (${customerSummary.needGreeting30d})` },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setCustomerFilter(f.id as 'all' | '3d' | '7d' | '30d')}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                          customerFilter === f.id
                            ? 'gold-shimmer text-[#121826] border-[#C6A75E]'
                            : 'bg-[#E8DCC8]/40 dark:bg-[#121826] border-[#C6A75E]/25 hover:border-[#C6A75E]/60'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full md:w-64">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                    <input
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Cari nama / nomor WA..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs focus:outline-none focus:ring-2 focus:ring-[#C6A75E]"
                    />
                  </div>
                </div>

                {filteredCustomers.length === 0 ? (
                  <div className="py-10 text-center rounded-2xl bg-[#E8DCC8]/25 dark:bg-[#121826]/60 border border-[#C6A75E]/20">
                    <p className="text-sm font-semibold opacity-80">
                      {customersList.length === 0
                        ? 'Belum ada pelanggan loyalty terdaftar.'
                        : 'Tidak ada pelanggan pada filter atau pencarian ini.'}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-[#C6A75E]/25">
                    <table className="w-full text-left border-collapse min-w-[680px]">
                      <thead>
                        <tr className="bg-[#1F2A44] text-[#E8DCC8] text-[11px] uppercase tracking-wider">
                          <th className="py-3 px-4 font-bold">Pelanggan</th>
                          <th className="py-3 px-4 font-bold">Nomor WhatsApp</th>
                          <th className="py-3 px-4 font-bold">Stamp</th>
                          <th className="py-3 px-4 font-bold">Kunjungan Terakhir</th>
                          <th className="py-3 px-4 font-bold">Status Retensi</th>
                          <th className="py-3 px-4 font-bold text-right">Aksi Sapa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#C6A75E]/15 text-xs">
                        {filteredCustomers.map((c) => {
                          const days = c.days_since_visit ?? 0;
                          const needsGreeting = days >= 3;
                          const tierBadge =
                            days >= 30
                              ? {
                                  label: `Perlu Disapa (${days} hr)`,
                                  cls: 'bg-[#7A2E3A]/15 text-[#7A2E3A] dark:bg-[#7A2E3A]/35 dark:text-[#f5b7c0] border-[#7A2E3A]/40',
                                }
                              : days >= 7
                                ? {
                                    label: `Perlu Disapa (${days} hr)`,
                                    cls: 'bg-[#C6A75E]/25 text-[#8A6922] dark:text-[#f0d890] border-[#C6A75E]/60',
                                  }
                                : days >= 3
                                  ? {
                                      label: `Perlu Disapa (${days} hr)`,
                                      cls: 'bg-[#1F2A44]/10 text-[#1F2A44] dark:bg-[#C6A75E]/15 dark:text-[#e7d195] border-[#C6A75E]/40',
                                    }
                                  : {
                                      label: days === 0 ? 'Aktif (Hari ini)' : `Aktif (${days} hr lalu)`,
                                      cls: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
                                    };

                          return (
                            <tr
                              key={c.id}
                              className="bg-white/60 dark:bg-[#121826]/70 hover:bg-[#E8DCC8]/30 dark:hover:bg-[#121826] transition"
                            >
                              <td className="py-3.5 px-4 font-bold">
                                {c.name || <span className="opacity-60 italic">Tanpa Nama</span>}
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-semibold text-[#1F2A44] dark:text-[#e7d195]">
                                    +{c.whatsapp_number}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(`+${c.whatsapp_number}`);
                                      setCopiedPhoneId(c.id);
                                      setTimeout(() => setCopiedPhoneId(null), 1800);
                                    }}
                                    title="Salin nomor WhatsApp"
                                    className="p-1 rounded-lg border border-[#C6A75E]/30 hover:bg-[#C6A75E]/15 transition"
                                  >
                                    {copiedPhoneId === c.id ? (
                                      <Check className="w-3.5 h-3.5 text-[#C6A75E]" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5 opacity-70" />
                                    )}
                                  </button>
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="font-bold text-[#C6A75E]">{c.current_stamps}</span>
                                <span className="opacity-65"> / total {c.total_stamps_earned ?? c.current_stamps}</span>
                              </td>
                              <td className="py-3.5 px-4 opacity-80">
                                {c.last_visit_at
                                  ? new Date(c.last_visit_at).toLocaleDateString('id-ID', {
                                      day: '2-digit',
                                      month: 'short',
                                      year: 'numeric',
                                    })
                                  : '-'}
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${tierBadge.cls}`}
                                >
                                  {tierBadge.label}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <a
                                  href={c.waUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-xs transition ${
                                    needsGreeting
                                      ? 'gold-shimmer text-[#121826] shadow-sm'
                                      : 'bg-[#1F2A44] dark:bg-[#1F2A44] text-[#E8DCC8] border border-[#C6A75E]/35 hover:border-[#C6A75E]'
                                  }`}
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  {needsGreeting ? 'Sapa WA' : 'Chat WA'}
                                </a>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })()}

          {tab === 'customize' && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 rounded-3xl p-6 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 space-y-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-lg">Kustomisasi Kartu &amp; Aturan (Bulk Update)</h2>
                    <p className="text-xs opacity-70">
                      Ubah nama, logo, warna, ikon, slot, cooldown, dan template WA lalu simpan sekaligus dalam 1 klik.
                    </p>
                  </div>
                  {hasUnsavedCardChanges && (
                    <span className="px-2.5 py-1 rounded-full bg-[#C6A75E]/20 border border-[#C6A75E]/50 text-[#C6A75E] text-[11px] font-bold">
                      Belum Disimpan
                    </span>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Nama Usaha di Kartu</label>
                    <input
                      value={business.name}
                      onChange={(e) => {
                        setBusiness({ ...business, name: e.target.value });
                        setHasUnsavedCardChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Logo Usaha (Preview Instan)</label>
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F2A44] dark:bg-[#121826] border border-[#C6A75E]/40 text-[#E8DCC8] text-xs font-bold cursor-pointer">
                      <Upload className="w-4 h-4 text-[#C6A75E]" />
                      {pendingLogoFile ? pendingLogoFile.name.slice(0, 18) : 'Pilih File Logo'}
                      <input type="file" accept="image/*" className="hidden" onChange={handleSelectLogo} />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Warna Utama Kartu</label>
                    <input
                      type="color"
                      value={business.card_config.primaryColor || '#1F2A44'}
                      onChange={(e) => {
                        setBusiness({
                          ...business,
                          card_config: { ...business.card_config, primaryColor: e.target.value },
                        });
                        setHasUnsavedCardChanges(true);
                      }}
                      className="w-full h-10 rounded-xl cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Warna Aksen Progress</label>
                    <input
                      type="color"
                      value={business.card_config.accentColor || '#C6A75E'}
                      onChange={(e) => {
                        setBusiness({
                          ...business,
                          card_config: { ...business.card_config, accentColor: e.target.value },
                        });
                        setHasUnsavedCardChanges(true);
                      }}
                      className="w-full h-10 rounded-xl cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Ikon Stamp</label>
                    <select
                      value={business.card_config.stampIcon || 'coffee'}
                      onChange={(e) => {
                        setBusiness({
                          ...business,
                          card_config: { ...business.card_config, stampIcon: e.target.value },
                        });
                        setHasUnsavedCardChanges(true);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                    >
                      <option value="coffee">Kopi</option>
                      <option value="scissors">Gunting (Barbershop)</option>
                      <option value="shirt">Baju (Laundry)</option>
                      <option value="car">Mobil/Motor</option>
                      <option value="footprints">Sepatu</option>
                      <option value="sparkles">Nail Art</option>
                      <option value="flower">Spa</option>
                      <option value="star">Bintang</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Jumlah Slot Stamp</label>
                    <input
                      type="number"
                      min={3}
                      max={20}
                      value={business.card_config.maxStamps || 10}
                      onChange={(e) => {
                        setBusiness({
                          ...business,
                          card_config: { ...business.card_config, maxStamps: Number(e.target.value) },
                        });
                        setHasUnsavedCardChanges(true);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Cooldown (detik)</label>
                    <input
                      type="number"
                      min={10}
                      max={300}
                      value={business.card_config.cooldownSeconds || 45}
                      onChange={(e) => {
                        setBusiness({
                          ...business,
                          card_config: { ...business.card_config, cooldownSeconds: Number(e.target.value) },
                        });
                        setHasUnsavedCardChanges(true);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Template Pesan WA (Perlu Disapa)</label>
                  <textarea
                    rows={3}
                    value={business.card_config.waGreetingTemplate || ''}
                    onChange={(e) => {
                      setBusiness({
                        ...business,
                        card_config: { ...business.card_config, waGreetingTemplate: e.target.value },
                      });
                      setHasUnsavedCardChanges(true);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                  />
                </div>

                <button
                  disabled={savingBulk}
                  onClick={handleBulkSaveCard}
                  className="w-full py-3.5 rounded-2xl gold-shimmer text-[#121826] font-bold text-sm shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {savingBulk ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {savingBulk ? 'Menyimpan Semua Perubahan...' : 'Simpan Semua Perubahan'}
                </button>
              </div>

              <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-2">
                <p className="text-xs font-semibold opacity-75">Live Preview Kartu Pelanggan</p>
                <LuxuryCard
                  businessName={business.name}
                  logoUrl={pendingLogoPreview || business.logo_url}
                  customerName="Pelanggan VIP"
                  whatsappNumber="6281234567890"
                  currentStamps={4}
                  maxStamps={business.card_config.maxStamps || 10}
                  stampIcon={business.card_config.stampIcon || 'coffee'}
                  primaryColor={business.card_config.primaryColor || '#1F2A44'}
                  accentColor={business.card_config.accentColor || '#C6A75E'}
                />
              </div>
            </div>
          )}

          {tab === 'plans' && planUsage && (
            <div className="space-y-6">
              <div className="rounded-3xl p-6 luxury-gradient text-[#E8DCC8] border border-[#C6A75E]/40 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-bold">
                    Status Paket Aktif: {planUsage.plan_type.toUpperCase()}
                  </p>
                  <h2 className="text-2xl font-bold text-white mt-1">
                    Sisa Kuota: {planUsage.remaining} Stamp
                  </h2>
                  <p className="text-xs text-[#E8DCC8]/75 mt-1">
                    Terpakai {planUsage.stamps_used} dari total {planUsage.stamp_quota} kuota stamp.
                  </p>
                </div>
                <div className="w-full sm:w-56 space-y-1.5">
                  <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full gold-shimmer rounded-full"
                      style={{
                        width: `${Math.min(100, Math.round((planUsage.stamps_used / Math.max(1, planUsage.stamp_quota)) * 100))}%`,
                      }}
                    />
                  </div>
                  <p className="text-[11px] text-right text-[#e7d195] font-semibold">
                    {Math.round((planUsage.stamps_used / Math.max(1, planUsage.stamp_quota)) * 100)}% terpakai
                  </p>
                </div>
              </div>

              <div className="rounded-2xl p-4 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25">
                <label className="block text-xs font-semibold mb-1">Catatan Pembayaran / Transfer (Opsional)</label>
                <input
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="Contoh: Transfer BCA a.n. Budi — untuk mempercepat verifikasi Admin"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {plans.map((p) => (
                  <div
                    key={p.code}
                    className={`rounded-3xl p-6 flex flex-col justify-between border relative ${
                      p.popular
                        ? 'luxury-gradient text-[#E8DCC8] border-2 border-[#C6A75E] shadow-xl'
                        : 'bg-white/80 dark:bg-[#1F2A44] border-[#C6A75E]/30'
                    }`}
                  >
                    {p.popular && (
                      <span className="absolute -top-3 right-4 px-3 py-0.5 rounded-full gold-shimmer text-[#121826] text-[10px] font-extrabold uppercase inline-flex items-center gap-1">
                        <Crown className="w-3 h-3" /> Paling Hemat
                      </span>
                    )}
                    <div>
                      <p className="text-xs font-bold text-[#C6A75E] uppercase">
                        {p.code === 'free' ? `${p.stamps}x Stamp` : `+${p.stamps}x Stamp`}
                      </p>
                      <h3 className={`text-lg font-bold mt-1 ${p.popular ? 'text-white' : ''}`}>{p.name}</h3>
                      <p className="text-2xl font-extrabold text-[#C6A75E] mt-2">
                        {p.priceIdr === 0 ? 'Rp 0' : `Rp ${p.priceIdr.toLocaleString('id-ID')}`}
                      </p>
                      <p className={`text-xs mt-2 ${p.popular ? 'text-[#E8DCC8]/80' : 'opacity-75'}`}>{p.description}</p>
                      <ul className="mt-4 space-y-1.5 text-xs">
                        {p.features.map((f) => (
                          <li key={f} className="flex items-start gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#C6A75E] shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {p.code === 'free' ? (
                      <div className="mt-6 py-2.5 rounded-xl bg-white/10 border border-[#C6A75E]/30 text-center text-xs font-bold opacity-75">
                        Paket Bawaan Aktif
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={orderingPlan === p.code}
                        onClick={() => handleOrderPlan(p.code as 'starter' | 'pro')}
                        className={`mt-6 w-full py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-60 ${
                          p.popular
                            ? 'gold-shimmer text-[#121826] shadow-lg'
                            : 'bg-[#1F2A44] dark:bg-[#121826] text-[#E8DCC8] border border-[#C6A75E]/40'
                        }`}
                      >
                        {orderingPlan === p.code && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        {orderingPlan === p.code ? 'Mengirim Pengajuan...' : `Ajukan ${p.name}`}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {planOrders.length > 0 && (
                <div className="rounded-3xl p-5 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-3">
                  <h3 className="font-bold text-sm">Riwayat Pengajuan Paket</h3>
                  <div className="space-y-2">
                    {planOrders.map((o) => (
                      <div
                        key={o.id}
                        className="p-3.5 rounded-2xl bg-[#E8DCC8]/40 dark:bg-[#121826] flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-bold">
                            +{o.stamps_amount} Stamp • Rp {Number(o.price_idr).toLocaleString('id-ID')}
                          </p>
                          <p className="text-[11px] opacity-70">
                            {new Date(o.created_at).toLocaleString('id-ID')}
                            {o.payment_note ? ` • ${o.payment_note}` : ''}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase ${
                            o.status === 'approved'
                              ? 'bg-[#1F2A44] text-[#e7d195] border border-[#C6A75E]'
                              : o.status === 'rejected'
                              ? 'bg-[#3A1B24] text-[#F5DFC6]'
                              : 'bg-[#C6A75E]/20 text-[#C6A75E]'
                          }`}
                        >
                          {o.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'rewards' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="rounded-3xl p-5 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-4">
                <h3 className="font-bold text-base">Hadiah Bertingkat</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setAddingReward(true);
                    try {
                      await apiFetch('/owner/rewards', {
                        method: 'POST',
                        token,
                        body: JSON.stringify({ title: newRewardTitle, stamps_required: newRewardStamps }),
                      });
                      setNewRewardTitle('');
                      await loadAll(token);
                      showNotice('Hadiah berhasil ditambahkan.', 'success');
                    } finally {
                      setAddingReward(false);
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    required
                    value={newRewardTitle}
                    onChange={(e) => setNewRewardTitle(e.target.value)}
                    placeholder="Nama hadiah"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    value={newRewardStamps}
                    onChange={(e) => setNewRewardStamps(Number(e.target.value))}
                    className="w-16 px-2 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs text-center"
                  />
                  <button
                    type="submit"
                    disabled={addingReward}
                    className="px-3 py-2 rounded-xl gold-shimmer text-[#121826] font-bold text-xs disabled:opacity-60"
                  >
                    {addingReward ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  </button>
                </form>
                <div className="space-y-2">
                  {rewards.map((r) => {
                    const isEditing = editingRewardId === r.id;
                    return (
                      <div
                        key={r.id}
                        className="p-3 rounded-xl bg-[#E8DCC8]/40 dark:bg-[#121826] flex justify-between items-center gap-2 text-xs"
                      >
                        {isEditing ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              setSavingReward(true);
                              try {
                                await apiFetch(`/owner/rewards/${r.id}`, {
                                  method: 'PATCH',
                                  token,
                                  body: JSON.stringify({
                                    title: editRewardTitle,
                                    stamps_required: editRewardStamps,
                                  }),
                                });
                                setEditingRewardId(null);
                                await loadAll(token);
                                showNotice('Hadiah berhasil diperbarui.', 'success');
                              } catch (err: any) {
                                showNotice(err.message || 'Gagal memperbarui hadiah.', 'error');
                              } finally {
                                setSavingReward(false);
                              }
                            }}
                            className="flex flex-1 items-center gap-2"
                          >
                            <input
                              required
                              value={editRewardTitle}
                              onChange={(e) => setEditRewardTitle(e.target.value)}
                              placeholder="Nama hadiah"
                              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1F2A44] border border-[#C6A75E]/40 text-xs"
                            />
                            <input
                              type="number"
                              min={1}
                              required
                              value={editRewardStamps}
                              onChange={(e) => setEditRewardStamps(Number(e.target.value))}
                              className="w-16 px-2 py-1.5 rounded-lg bg-white dark:bg-[#1F2A44] border border-[#C6A75E]/40 text-xs text-center"
                            />
                            <button
                              type="submit"
                              disabled={savingReward}
                              aria-label="Simpan Edit Hadiah"
                              className="p-1.5 rounded-lg gold-shimmer text-[#121826] font-bold disabled:opacity-60"
                            >
                              {savingReward ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              type="button"
                              disabled={savingReward}
                              onClick={() => setEditingRewardId(null)}
                              aria-label="Batal Edit Hadiah"
                              className="p-1.5 rounded-lg border border-[#C6A75E]/30 opacity-75 hover:opacity-100"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        ) : (
                          <>
                            <span>
                              <b>{r.title}</b> ({r.stamps_required} stamp)
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingRewardId(r.id);
                                  setEditRewardTitle(r.title);
                                  setEditRewardStamps(Number(r.stamps_required));
                                }}
                                aria-label="Edit Hadiah"
                                className="text-[#C6A75E] hover:opacity-80"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                disabled={deletingId === r.id}
                                onClick={async () => {
                                  setDeletingId(r.id);
                                  try {
                                    await apiFetch(`/owner/rewards/${r.id}`, { method: 'DELETE', token });
                                    await loadAll(token);
                                  } finally {
                                    setDeletingId(null);
                                  }
                                }}
                                aria-label="Hapus Hadiah"
                                className="text-[#B85C5C] hover:text-red-500 disabled:opacity-50"
                              >
                                {deletingId === r.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl p-5 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-4">
                <h3 className="font-bold text-base">Daftar Menu / Layanan</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setAddingMenu(true);
                    try {
                      await apiFetch('/owner/menus', {
                        method: 'POST',
                        token,
                        body: JSON.stringify({ name: newMenuName }),
                      });
                      setNewMenuName('');
                      await loadAll(token);
                      showNotice('Menu berhasil ditambahkan.', 'success');
                    } finally {
                      setAddingMenu(false);
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    required
                    value={newMenuName}
                    onChange={(e) => setNewMenuName(e.target.value)}
                    placeholder="Nama menu"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={addingMenu}
                    className="px-3 py-2 rounded-xl gold-shimmer text-[#121826] font-bold text-xs disabled:opacity-60"
                  >
                    {addingMenu ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  </button>
                </form>
                <div className="space-y-2">
                  {menus.map((m) => (
                    <div
                      key={m.id}
                      className="p-3 rounded-xl bg-[#E8DCC8]/40 dark:bg-[#121826] flex justify-between items-center text-xs"
                    >
                      <span>
                        <b>{m.name}</b> {m.is_default && <span className="text-[#C6A75E]">(Default)</span>}
                      </span>
                      <button
                        disabled={deletingId === m.id}
                        onClick={async () => {
                          setDeletingId(m.id);
                          try {
                            await apiFetch(`/owner/menus/${m.id}`, { method: 'DELETE', token });
                            await loadAll(token);
                          } finally {
                            setDeletingId(null);
                          }
                        }}
                        className="text-[#B85C5C] hover:text-red-500 disabled:opacity-50"
                      >
                        {deletingId === m.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'branches' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="rounded-3xl p-5 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-4">
                <h3 className="font-bold text-base">Cabang Usaha</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setAddingBranch(true);
                    try {
                      await apiFetch('/owner/branches', {
                        method: 'POST',
                        token,
                        body: JSON.stringify({ name: newBranchName }),
                      });
                      setNewBranchName('');
                      await loadAll(token);
                      showNotice('Cabang baru berhasil ditambahkan.', 'success');
                    } finally {
                      setAddingBranch(false);
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    required
                    value={newBranchName}
                    onChange={(e) => setNewBranchName(e.target.value)}
                    placeholder="Nama cabang baru"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={addingBranch}
                    className="px-3 py-2 rounded-xl gold-shimmer text-[#121826] font-bold text-xs disabled:opacity-60"
                  >
                    {addingBranch ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  </button>
                </form>
                <div className="space-y-2">
                  {branches.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl bg-[#E8DCC8]/40 dark:bg-[#121826] flex justify-between items-center text-xs"
                    >
                      <b>{b.name}</b>
                      <button
                        disabled={deletingId === b.id}
                        onClick={async () => {
                          setDeletingId(b.id);
                          try {
                            await apiFetch(`/owner/branches/${b.id}`, { method: 'DELETE', token });
                            await loadAll(token);
                          } finally {
                            setDeletingId(null);
                          }
                        }}
                        className="text-[#B85C5C] hover:text-red-500 disabled:opacity-50"
                      >
                        {deletingId === b.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl p-5 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-4">
                <h3 className="font-bold text-base">Akun Kasir (PIN 6 Digit)</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setAddingCashier(true);
                    try {
                      await apiFetch('/owner/cashiers', {
                        method: 'POST',
                        token,
                        body: JSON.stringify({ branch_id: newCashierBranch, name: newCashierName, pin: newCashierPin }),
                      });
                      setNewCashierName('');
                      setNewCashierPin('');
                      await loadAll(token);
                      showNotice('Akun kasir berhasil ditambahkan.', 'success');
                    } finally {
                      setAddingCashier(false);
                    }
                  }}
                  className="space-y-2.5"
                >
                  <select
                    value={newCashierBranch}
                    onChange={(e) => setNewCashierBranch(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      required
                      value={newCashierName}
                      onChange={(e) => setNewCashierName(e.target.value)}
                      placeholder="Nama kasir"
                      className="sm:col-span-6 px-3 py-2.5 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                    />
                    <div className="relative sm:col-span-4">
                      <input
                        type={showNewCashierPin ? 'text' : 'password'}
                        inputMode="numeric"
                        required
                        maxLength={6}
                        value={newCashierPin}
                        onChange={(e) => setNewCashierPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="PIN 6 digit"
                        className="w-full pl-3 pr-8 py-2.5 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs font-mono tracking-widest"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewCashierPin((p) => !p)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-70"
                        aria-label="Toggle PIN Kasir"
                      >
                        {showNewCashierPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <button
                      type="submit"
                      disabled={addingCashier}
                      className="sm:col-span-2 px-3 py-2.5 rounded-xl gold-shimmer text-[#121826] font-bold text-xs disabled:opacity-60 flex items-center justify-center"
                    >
                      {addingCashier ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    </button>
                  </div>
                </form>
                <div className="space-y-2">
                  {cashiers.map((c) => (
                    <div
                      key={c.id}
                      className="p-3 rounded-xl bg-[#E8DCC8]/40 dark:bg-[#121826] flex justify-between items-center text-xs"
                    >
                      <span>
                        <b>{c.name}</b> • {c.branches?.name}
                      </span>
                      <button
                        disabled={deletingId === c.id}
                        onClick={async () => {
                          setDeletingId(c.id);
                          try {
                            await apiFetch(`/owner/cashiers/${c.id}`, { method: 'DELETE', token });
                            await loadAll(token);
                          } finally {
                            setDeletingId(null);
                          }
                        }}
                        className="text-[#B85C5C] hover:text-red-500 disabled:opacity-50"
                      >
                        {deletingId === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'qr-meja' && (
            <div className="max-w-md mx-auto rounded-3xl p-6 bg-white/85 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-xl text-center space-y-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-semibold">QR Meja Kasir</p>
                <h3 className="text-lg font-bold mt-1">{business.name}</h3>
                <p className="text-xs opacity-75 mt-1">
                  Cetak atau tampilkan QR ini di meja kasir agar pelanggan dapat scan dan langsung membuka kartu loyalty toko Anda.
                </p>
              </div>
              <div className="flex justify-center">
                <CrispQrCode
                  value={customerPortalUrl}
                  size={216}
                  downloadFileName={`qr-meja-${business.slug}.png`}
                  downloadTitle={business.name}
                />
              </div>
              <div className="p-3 rounded-2xl bg-[#E8DCC8]/50 dark:bg-[#121826] text-xs font-mono break-all">
                {customerPortalUrl}
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(customerPortalUrl);
                  setCopiedQrUrl(true);
                  setTimeout(() => setCopiedQrUrl(false), 2000);
                }}
                className="w-full py-3 rounded-2xl gold-shimmer text-[#121826] font-bold text-xs flex items-center justify-center gap-2 shadow"
              >
                {copiedQrUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedQrUrl ? 'Link Tersalin!' : 'Salin Link Kartu Pelanggan'}
              </button>
            </div>
          )}

          {tab === 'export' && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-3xl p-6 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-3">
                <h3 className="font-bold text-base">Export Laporan Excel (.xlsx)</h3>
                <p className="text-xs opacity-75">
                  Unduh data pelanggan, riwayat stamp, dan penukaran hadiah dalam format Excel.
                </p>
                <button
                  disabled={downloadingExcel}
                  onClick={downloadExcel}
                  className="px-5 py-3 rounded-2xl gold-shimmer text-[#121826] font-bold text-xs flex items-center gap-2 disabled:opacity-60"
                >
                  {downloadingExcel ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  {downloadingExcel ? 'Menyiapkan Excel...' : 'Download Laporan (.xlsx)'}
                </button>
              </div>
              <div className="rounded-3xl p-6 bg-white/75 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-3">
                <h3 className="font-bold text-base">Pengarsipan Data (&gt; 12 Bulan)</h3>
                <p className="text-xs opacity-75">Arsipkan transaksi lama agar dashboard dan database tetap ringan.</p>
                <button
                  disabled={archiving}
                  onClick={async () => {
                    setArchiving(true);
                    try {
                      const res = await apiFetch<{ archivedCount: number }>('/owner/archive', {
                        method: 'POST',
                        token,
                      });
                      showNotice(`${res.archivedCount} transaksi lama berhasil diarsipkan.`, 'success');
                    } finally {
                      setArchiving(false);
                    }
                  }}
                  className="px-5 py-3 rounded-2xl bg-[#1F2A44] dark:bg-[#121826] text-[#C6A75E] border border-[#C6A75E]/40 font-bold text-xs flex items-center gap-2 disabled:opacity-60"
                >
                  {archiving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Archive className="w-4 h-4" />}
                  {archiving ? 'Mengarsipkan...' : 'Arsipkan Transaksi Lama'}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
