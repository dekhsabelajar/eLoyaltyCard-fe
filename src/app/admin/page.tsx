'use client';

import {
  ArrowLeft,
  Award,
  BarChart3,
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  Gift,
  History,
  Loader2,
  LogOut,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Sun,
  Users,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { LuxuryNotice, NoticeVariant } from '@/components/LuxuryNotice';
import { useTheme } from '@/components/Providers';
import { apiFetch } from '@/lib/api';

export default function AdminDashboardPage() {
  const { dark, toggleTheme } = useTheme();
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState('admin@eloyaltycard.id');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<'overview' | 'orders' | 'businesses' | 'customers' | 'transactions'>('overview');
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState<any>(null);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [actionId, setActionId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ variant: NoticeVariant; text: string } | null>(null);

  const showNotice = (text: string, variant: NoticeVariant = 'success') => {
    setNotice({ variant, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadAll = useCallback(async (authToken: string) => {
    setLoading(true);
    try {
      const [ov, biz, ord, cust, txs] = await Promise.all([
        apiFetch('/admin/overview', { token: authToken }),
        apiFetch<{ businesses: any[] }>('/admin/businesses', { token: authToken }),
        apiFetch<{ orders: any[] }>('/admin/orders', { token: authToken }),
        apiFetch<{ customers: any[] }>('/admin/customers', { token: authToken }),
        apiFetch<{ transactions: any[] }>('/admin/transactions', { token: authToken }),
      ]);
      setOverview(ov);
      setBusinesses(biz.businesses);
      setOrders(ord.orders);
      setCustomers(cust.customers);
      setTransactions(txs.transactions);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('eloyalty_admin_token');
    if (saved) {
      setToken(saved);
      loadAll(saved).catch(() => {
        localStorage.removeItem('eloyalty_admin_token');
        setToken(null);
      });
    }
  }, [loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await apiFetch<{ token: string }>('/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('eloyalty_admin_token', res.token);
      setToken(res.token);
      await loadAll(res.token);
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOrderAction = async (orderId: string, action: 'approve' | 'reject') => {
    if (!token) return;
    setActionId(orderId);
    try {
      await apiFetch(`/admin/orders/${orderId}/${action}`, { method: 'POST', token });
      await loadAll(token);
      showNotice(
        action === 'approve'
          ? 'Order disetujui dan kuota stamp usaha berhasil ditambahkan!'
          : 'Order upgrade ditolak.',
        action === 'approve' ? 'success' : 'info'
      );
    } catch (err: any) {
      showNotice(err.message, 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleAddQuota = async (bizId: string, addStamps: number, planType: 'starter' | 'pro') => {
    if (!token) return;
    setActionId(`${bizId}-${addStamps}`);
    try {
      await apiFetch(`/admin/businesses/${bizId}/quota`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ add_stamps: addStamps, plan_type: planType }),
      });
      await loadAll(token);
      showNotice(`Berhasil menambahkan +${addStamps} kuota stamp!`, 'success');
    } catch (err: any) {
      showNotice(err.message, 'error');
    } finally {
      setActionId(null);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 max-w-md mx-auto">
        <form
          onSubmit={handleLogin}
          className="w-full rounded-3xl p-7 bg-[#E8DCC8]/60 dark:bg-[#1F2A44] border border-[#C6A75E]/35 shadow-xl space-y-4"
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
              <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-semibold">Super Admin</p>
              <h1 className="text-xl font-bold mt-0.5 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-5 h-5 text-[#C6A75E]" /> Admin Console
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
            <label className="block text-xs font-semibold mb-1">Email Admin</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white/85 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Password Admin</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password admin"
                className="w-full pl-4 pr-11 py-3 rounded-2xl bg-white/85 dark:bg-[#121826] border border-[#C6A75E]/30 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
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
            {authLoading ? 'Memverifikasi...' : 'Masuk Admin Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  const q = search.trim().toLowerCase();
  const filteredBusinesses = businesses.filter(
    (b) => !q || b.name?.toLowerCase().includes(q) || b.slug?.toLowerCase().includes(q) || b.owner_email?.toLowerCase().includes(q)
  );
  const filteredCustomers = customers.filter(
    (c) => !q || c.whatsapp_number?.includes(q) || c.name?.toLowerCase().includes(q) || c.businesses?.name?.toLowerCase().includes(q)
  );
  const filteredTxs = transactions.filter(
    (t) => !q || t.businesses?.name?.toLowerCase().includes(q) || t.customers?.whatsapp_number?.includes(q) || t.type?.toLowerCase().includes(q)
  );

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="p-2 rounded-xl border border-[#C6A75E]/30 bg-white/60 dark:bg-[#1F2A44]"
            aria-label="Kembali ke Beranda"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Super Admin Console
            </p>
            <h1 className="text-2xl font-bold">Monitoring Seluruh Platform</h1>
          </div>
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
              localStorage.removeItem('eloyalty_admin_token');
              setPassword('');
              setToken(null);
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
          { id: 'overview', label: 'Ringkasan Global', icon: BarChart3 },
          { id: 'orders', label: `Order Paket (${overview?.pendingOrders ?? 0})`, icon: CreditCard },
          { id: 'businesses', label: `Semua Usaha (${businesses.length})`, icon: Building2 },
          { id: 'customers', label: `Pelanggan (${customers.length})`, icon: Users },
          { id: 'transactions', label: `Transaksi (${transactions.length})`, icon: History },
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

      {tab !== 'overview' && tab !== 'orders' && (
        <div className="relative max-w-md mb-5">
          <Search className="w-4 h-4 text-[#C6A75E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari usaha, email, nomor WA..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 text-xs"
          />
        </div>
      )}

      {loading && !overview ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-pulse">
          <div className="h-28 rounded-3xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
          <div className="h-28 rounded-3xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
          <div className="h-28 rounded-3xl bg-[#E8DCC8]/50 dark:bg-[#1F2A44]" />
        </div>
      ) : (
        <>
          {tab === 'overview' && overview && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: 'Total Usaha Terdaftar', val: overview.totalBusinesses, icon: Building2 },
                { label: 'Total Pelanggan Global', val: overview.totalCustomers, icon: Users },
                { label: 'Total Stamp Diberikan', val: overview.totalStamps, icon: Award },
                { label: 'Total Penukaran Hadiah', val: overview.totalRedeems, icon: Gift },
                {
                  label: 'Pendapatan Paket (Approved)',
                  val: `Rp ${Number(overview.totalRevenueIdr || 0).toLocaleString('id-ID')}`,
                  icon: CreditCard,
                },
                { label: 'Order Upgrade Pending', val: overview.pendingOrders, icon: ShieldCheck },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="rounded-3xl p-5 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 shadow-sm flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs opacity-70">{kpi.label}</p>
                      <p className="text-2xl sm:text-3xl font-bold text-[#C6A75E] mt-1">{kpi.val}</p>
                    </div>
                    <div className="w-11 h-11 rounded-2xl bg-[#C6A75E]/15 border border-[#C6A75E]/30 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#C6A75E]" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <p className="text-sm opacity-70 py-8 text-center">Belum ada pengajuan upgrade paket.</p>
              ) : (
                orders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-3xl p-5 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-bold text-sm">
                        {o.businesses?.name || 'Usaha'} ({o.businesses?.slug})
                      </p>
                      <p className="text-xs text-[#C6A75E] font-bold mt-0.5">
                        Paket +{o.stamps_amount} Stamp • Rp {Number(o.price_idr).toLocaleString('id-ID')}
                      </p>
                      <p className="text-[11px] opacity-70 mt-1">
                        {new Date(o.created_at).toLocaleString('id-ID')}
                        {o.payment_note ? ` • Catatan: ${o.payment_note}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {o.status === 'pending' ? (
                        <>
                          <button
                            disabled={actionId === o.id}
                            onClick={() => handleOrderAction(o.id, 'approve')}
                            className="px-4 py-2 rounded-xl gold-shimmer text-[#121826] font-bold text-xs flex items-center gap-1.5 disabled:opacity-50"
                          >
                            {actionId === o.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            Setujui
                          </button>
                          <button
                            disabled={actionId === o.id}
                            onClick={() => handleOrderAction(o.id, 'reject')}
                            className="px-4 py-2 rounded-xl bg-[#3A1B24] text-[#F5DFC6] border border-[#C6A75E]/40 font-bold text-xs flex items-center gap-1.5 disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Tolak
                          </button>
                        </>
                      ) : (
                        <span className="px-3 py-1 rounded-full bg-[#1F2A44] text-[#e7d195] border border-[#C6A75E]/40 text-xs font-bold uppercase">
                          {o.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'businesses' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBusinesses.map((b) => (
                <div
                  key={b.id}
                  className="rounded-3xl p-5 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/30 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-base">{b.name}</h3>
                      <p className="text-xs opacity-70">
                        /c/{b.slug} • Owner: {b.owner_email}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#1F2A44] text-[#e7d195] border border-[#C6A75E]/40 text-[10px] font-bold uppercase">
                      {b.plan_type || 'free'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2 rounded-xl bg-[#E8DCC8]/40 dark:bg-[#121826]">
                      <p className="opacity-65 text-[10px]">Cabang</p>
                      <p className="font-bold">{b.branch_count}</p>
                    </div>
                    <div className="p-2 rounded-xl bg-[#E8DCC8]/40 dark:bg-[#121826]">
                      <p className="opacity-65 text-[10px]">Pelanggan</p>
                      <p className="font-bold">{b.customer_count}</p>
                    </div>
                    <div className="p-2 rounded-xl bg-[#E8DCC8]/40 dark:bg-[#121826]">
                      <p className="opacity-65 text-[10px]">Kuota Stamp</p>
                      <p className="font-bold text-[#C6A75E]">
                        {b.stamps_used ?? 0}/{b.stamp_quota ?? 30}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      disabled={actionId === `${b.id}-50`}
                      onClick={() => handleAddQuota(b.id, 50, 'starter')}
                      className="px-3 py-1.5 rounded-xl bg-[#1F2A44] dark:bg-[#121826] border border-[#C6A75E]/40 text-[#E8DCC8] text-[11px] font-bold flex items-center gap-1 disabled:opacity-50"
                    >
                      <Plus className="w-3 h-3 text-[#C6A75E]" /> +50 Stamp
                    </button>
                    <button
                      disabled={actionId === `${b.id}-500`}
                      onClick={() => handleAddQuota(b.id, 500, 'pro')}
                      className="px-3 py-1.5 rounded-xl gold-shimmer text-[#121826] text-[11px] font-bold flex items-center gap-1 disabled:opacity-50"
                    >
                      <Plus className="w-3 h-3" /> +500 Stamp
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'customers' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredCustomers.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl p-4 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/25 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-bold">
                      {c.name || 'Pelanggan'} (+{c.whatsapp_number})
                    </p>
                    <p className="opacity-70">{c.businesses?.name || '-'}</p>
                  </div>
                  <span className="font-bold text-[#C6A75E] shrink-0">{c.current_stamps} stamp</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'transactions' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredTxs.map((t) => (
                <div
                  key={t.id}
                  className={`rounded-2xl p-4 bg-white/80 dark:bg-[#1F2A44] border border-[#C6A75E]/25 flex items-center justify-between gap-2 text-xs ${
                    t.is_undone ? 'opacity-50 line-through' : ''
                  }`}
                >
                  <div>
                    <p className="font-bold">
                      {t.businesses?.name} • +{t.customers?.whatsapp_number}
                    </p>
                    <p className="opacity-70 text-[11px]">
                      {t.type} • {t.type === 'STAMP' ? t.menus?.name || 'Stamp' : t.rewards?.title || 'Redeem'} •{' '}
                      {new Date(t.created_at).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <span className="font-bold text-[#C6A75E] shrink-0">
                    {t.stamps_delta > 0 ? `+${t.stamps_delta}` : t.stamps_delta}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
