'use client';

import {
  Archive,
  ArrowLeft,
  Award,
  BarChart3,
  Building2,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Gift,
  Loader2,
  LogOut,
  MessageCircle,
  Moon,
  Palette,
  Plus,
  QrCode,
  Sun,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { CrispQrCode } from '@/components/CrispQrCode';
import { LuxuryCard } from '@/components/LuxuryCard';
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
  const [showObPin, setShowObPin] = useState(false);
  const [onboardingLoading, setOnboardingLoading] = useState(false);

  // Dashboard states
  const [tab, setTab] = useState<
    'analytics' | 'retention' | 'customize' | 'rewards' | 'branches' | 'qr-meja' | 'export'
  >('analytics');
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [analytics, setAnalytics] = useState<any>(null);
  const [inactiveList, setInactiveList] = useState<any[]>([]);
  const [rewards, setRewards] = useState<any[]>([]);
  const [menus, setMenus] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [cashiers, setCashiers] = useState<any[]>([]);
  const [toast, setToast] = useState('');

  // Action loading states
  const [savingConfig, setSavingConfig] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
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
  const [newMenuName, setNewMenuName] = useState('');
  const [newBranchName, setNewBranchName] = useState('');
  const [newCashierName, setNewCashierName] = useState('');
  const [newCashierBranch, setNewCashierBranch] = useState('');
  const [newCashierPin, setNewCashierPin] = useState('');
  const [showNewCashierPin, setShowNewCashierPin] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadAll = useCallback(async (authToken: string) => {
    setDashboardLoading(true);
    try {
      const bizRes = await apiFetch<{ business: Business }>('/owner/business', { token: authToken });
      setBusiness(bizRes.business);

      const [anaRes, retRes, rewRes, menRes, brRes, casRes] = await Promise.all([
        apiFetch('/owner/analytics', { token: authToken }),
        apiFetch<{ customers: any[] }>('/owner/customers/inactive', { token: authToken }),
        apiFetch<{ rewards: any[] }>('/owner/rewards', { token: authToken }),
        apiFetch<{ menus: any[] }>('/owner/menus', { token: authToken }),
        apiFetch<{ branches: any[] }>('/owner/branches', { token: authToken }),
        apiFetch<{ cashiers: any[] }>('/owner/cashiers', { token: authToken }),
      ]);

      setAnalytics(anaRes);
      setInactiveList(retRes.customers);
      setRewards(rewRes.rewards);
      setMenus(menRes.menus);
      setBranches(brRes.branches);
      setCashiers(casRes.cashiers);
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
      showToast('Usaha berhasil dibuat!');
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setOnboardingLoading(false);
    }
  };

  const saveCardConfig = async () => {
    if (!token || !business) return;
    setSavingConfig(true);
    try {
      const res = await apiFetch<{ business: Business }>('/owner/business', {
        method: 'PATCH',
        token,
        body: JSON.stringify({ name: business.name, card_config: business.card_config }),
      });
      setBusiness(res.business);
      showToast('Pengaturan kartu disimpan!');
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSavingConfig(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    const fd = new FormData();
    fd.append('logo', file);
    setUploadingLogo(true);
    try {
      const res = await apiFetch<{ business: Business }>('/owner/business/logo', {
        method: 'POST',
        token,
        body: fd,
      });
      setBusiness(res.business);
      showToast('Logo berhasil diunggah!');
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setUploadingLogo(false);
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
          {authError && <p className="text-xs text-red-500 text-center">{authError}</p>}
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email usaha"
            className="w-full px-4 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
          />
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 karakter)"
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
      <div className="min-h-screen py-10 px-4 max-w-2xl mx-auto">
        <form
          onSubmit={handleOnboarding}
          className="rounded-3xl p-7 bg-[#E8DCC8]/60 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-xl space-y-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-semibold">Setup Awal</p>
              <h1 className="text-2xl font-bold">Pilih 1 dari 8 Template Usaha</h1>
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
          {toast && <p className="text-xs text-red-500 font-semibold">{toast}</p>}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {templates.map((t) => (
              <button
                type="button"
                key={t.type}
                onClick={() => setObTemplate(t.type)}
                className={`p-3 rounded-2xl border text-left text-xs font-bold transition ${
                  obTemplate === t.type
                    ? 'gold-shimmer text-[#121826] border-[#C6A75E]'
                    : 'bg-white/60 dark:bg-[#121826] border-[#C6A75E]/25'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <input
              required
              value={obName}
              onChange={(e) => {
                setObName(e.target.value);
                setObSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
              }}
              placeholder="Nama Usaha (cth: Kopi Senja)"
              className="px-4 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
            />
            <input
              required
              value={obSlug}
              onChange={(e) => setObSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="Slug URL (cth: kopi-senja)"
              className="px-4 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
            />
            <input
              required
              value={obBranch}
              onChange={(e) => setObBranch(e.target.value)}
              placeholder="Nama Cabang Pertama"
              className="px-4 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
            />
            <div className="flex gap-2">
              <input
                required
                value={obCashierName}
                onChange={(e) => setObCashierName(e.target.value)}
                placeholder="Nama Kasir"
                className="flex-1 px-3 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
              />
              <div className="relative w-32">
                <input
                  type={showObPin ? 'text' : 'password'}
                  required
                  maxLength={6}
                  value={obCashierPin}
                  onChange={(e) => setObCashierPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="PIN 6 Digit"
                  className="w-full pl-3 pr-8 py-3 rounded-2xl bg-white/80 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm text-center font-bold"
                />
                <button
                  type="button"
                  onClick={() => setShowObPin((p) => !p)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100"
                  aria-label="Toggle PIN"
                >
                  {showObPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={onboardingLoading}
            className="w-full py-3.5 rounded-2xl gold-shimmer text-[#121826] font-bold shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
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
    <div className="min-h-screen max-w-6xl mx-auto px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-semibold">Owner Dashboard</p>
          <h1 className="text-2xl font-bold">{business.name}</h1>
          <p className="text-xs opacity-70">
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

      {toast && (
        <div className="mb-4 p-3 rounded-2xl gold-shimmer text-[#121826] text-xs font-bold">{toast}</div>
      )}

      <div className="flex overflow-x-auto sm:flex-wrap gap-2 mb-6 pb-1">
        {[
          { id: 'analytics', label: 'Analitik', icon: BarChart3 },
          { id: 'retention', label: 'Perlu Disapa', icon: Users },
          { id: 'customize', label: 'Kustomisasi Kartu', icon: Palette },
          { id: 'rewards', label: 'Hadiah & Menu', icon: Gift },
          { id: 'branches', label: 'Cabang & Kasir', icon: Building2 },
          { id: 'qr-meja', label: 'QR Meja', icon: QrCode },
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
                <div className="rounded-3xl p-5 bg-white/70 dark:bg-[#1F2A44] border border-[#C6A75E]/25">
                  <h3 className="font-bold text-sm mb-3">Aktivitas Stamp & Penukaran Harian</h3>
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
                <div className="rounded-3xl p-5 bg-white/70 dark:bg-[#1F2A44] border border-[#C6A75E]/25">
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
                <div className="rounded-3xl p-5 bg-white/70 dark:bg-[#1F2A44] border border-[#C6A75E]/25">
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

          {tab === 'retention' && (
            <div className="rounded-3xl p-6 bg-white/70 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-4">
              <div>
                <h2 className="font-bold text-lg">Daftar Perlu Disapa (&gt; 30 Hari Tidak Berkunjung)</h2>
                <p className="text-xs opacity-70">Klik Sapa via WA untuk mengirim pesan pengingat otomatis.</p>
              </div>
              {inactiveList.length === 0 ? (
                <p className="text-sm opacity-70">Semua pelanggan masih aktif berkunjung!</p>
              ) : (
                <div className="space-y-2.5">
                  {inactiveList.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl bg-[#E8DCC8]/40 dark:bg-[#121826] flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm">{c.name || `+${c.whatsapp_number}`}</p>
                        <p className="text-xs opacity-70">
                          Stamp: {c.current_stamps} • Terakhir: {new Date(c.last_visit_at).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                      <a
                        href={c.waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 rounded-xl gold-shimmer text-[#121826] font-bold text-xs flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-4 h-4" /> Sapa via WA
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'customize' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="rounded-3xl p-6 bg-white/70 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-4">
                <h2 className="font-bold text-lg">Kustomisasi Kartu & Aturan</h2>
                <div>
                  <label className="block text-xs font-semibold mb-1">Logo Usaha</label>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1F2A44] dark:bg-[#121826] border border-[#C6A75E]/40 text-[#E8DCC8] text-xs font-bold cursor-pointer">
                    {uploadingLogo ? (
                      <Loader2 className="w-4 h-4 text-[#C6A75E] animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4 text-[#C6A75E]" />
                    )}
                    {uploadingLogo ? 'Mengunggah...' : 'Upload Logo'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploadingLogo} />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Warna Kartu</label>
                    <input
                      type="color"
                      value={business.card_config.primaryColor || '#1F2A44'}
                      onChange={(e) =>
                        setBusiness({ ...business, card_config: { ...business.card_config, primaryColor: e.target.value } })
                      }
                      className="w-full h-10 rounded-xl cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Ikon Stamp</label>
                    <select
                      value={business.card_config.stampIcon || 'coffee'}
                      onChange={(e) =>
                        setBusiness({ ...business, card_config: { ...business.card_config, stampIcon: e.target.value } })
                      }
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
                      onChange={(e) =>
                        setBusiness({
                          ...business,
                          card_config: { ...business.card_config, maxStamps: Number(e.target.value) },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Cooldown Anti-Dobel (detik)</label>
                    <input
                      type="number"
                      min={10}
                      max={300}
                      value={business.card_config.cooldownSeconds || 45}
                      onChange={(e) =>
                        setBusiness({
                          ...business,
                          card_config: { ...business.card_config, cooldownSeconds: Number(e.target.value) },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Template Pesan WA (Perlu Disapa)</label>
                  <textarea
                    rows={3}
                    value={business.card_config.waGreetingTemplate || ''}
                    onChange={(e) =>
                      setBusiness({
                        ...business,
                        card_config: { ...business.card_config, waGreetingTemplate: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                  />
                </div>
                <button
                  disabled={savingConfig}
                  onClick={saveCardConfig}
                  className="w-full py-3 rounded-2xl gold-shimmer text-[#121826] font-bold text-sm shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {savingConfig && <Loader2 className="w-4 h-4 animate-spin" />}
                  {savingConfig ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </button>
              </div>

              <div>
                <p className="text-xs font-semibold mb-2 opacity-75">Preview Kartu Pelanggan</p>
                <LuxuryCard
                  businessName={business.name}
                  logoUrl={business.logo_url}
                  customerName="Pelanggan VIP"
                  whatsappNumber="6281234567890"
                  currentStamps={3}
                  maxStamps={business.card_config.maxStamps || 10}
                  stampIcon={business.card_config.stampIcon || 'coffee'}
                  primaryColor={business.card_config.primaryColor || '#1F2A44'}
                />
              </div>
            </div>
          )}

          {tab === 'rewards' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="rounded-3xl p-5 bg-white/70 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-4">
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
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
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
                  {rewards.map((r) => (
                    <div
                      key={r.id}
                      className="p-3 rounded-xl bg-[#E8DCC8]/40 dark:bg-[#121826] flex justify-between items-center text-xs"
                    >
                      <span>
                        <b>{r.title}</b> ({r.stamps_required} stamp)
                      </span>
                      <button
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
                        className="text-red-500 disabled:opacity-50"
                      >
                        {deletingId === r.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl p-5 bg-white/70 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-4">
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
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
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
                        className="text-red-500 disabled:opacity-50"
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
              <div className="rounded-3xl p-5 bg-white/70 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-4">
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
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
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
                        className="text-red-500 disabled:opacity-50"
                      >
                        {deletingId === b.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl p-5 bg-white/70 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-4">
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
                    } finally {
                      setAddingCashier(false);
                    }
                  }}
                  className="space-y-2"
                >
                  <select
                    value={newCashierBranch}
                    onChange={(e) => setNewCashierBranch(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <input
                      required
                      value={newCashierName}
                      onChange={(e) => setNewCashierName(e.target.value)}
                      placeholder="Nama kasir"
                      className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs"
                    />
                    <div className="relative w-32">
                      <input
                        type={showNewCashierPin ? 'text' : 'password'}
                        required
                        maxLength={6}
                        value={newCashierPin}
                        onChange={(e) => setNewCashierPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="PIN 6 digit"
                        className="w-full pl-2 pr-7 py-2 rounded-xl bg-white dark:bg-[#121826] border border-[#C6A75E]/30 text-xs text-center"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewCashierPin((p) => !p)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 opacity-70"
                        aria-label="Toggle PIN Kasir"
                      >
                        {showNewCashierPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <button
                      type="submit"
                      disabled={addingCashier}
                      className="px-3 py-2 rounded-xl gold-shimmer text-[#121826] font-bold text-xs disabled:opacity-60"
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
                        className="text-red-500 disabled:opacity-50"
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
            <div className="max-w-md mx-auto rounded-3xl p-6 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-xl text-center space-y-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-semibold">QR Meja Kasir</p>
                <h3 className="text-lg font-bold mt-1">{business.name}</h3>
                <p className="text-xs opacity-75 mt-1">
                  Cetak atau tampilkan QR ini di meja kasir agar pelanggan dapat scan dan langsung membuka kartu loyalty toko Anda.
                </p>
              </div>
              <div className="flex justify-center">
                <CrispQrCode value={customerPortalUrl} size={216} />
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
              <div className="rounded-3xl p-6 bg-white/70 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-3">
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
              <div className="rounded-3xl p-6 bg-white/70 dark:bg-[#1F2A44] border border-[#C6A75E]/25 space-y-3">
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
                      showToast(`${res.archivedCount} transaksi lama berhasil diarsipkan.`);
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
