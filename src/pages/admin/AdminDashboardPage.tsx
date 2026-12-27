import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  ClipboardList,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../../lib/firebase.ts';
import type { AdminOverviewData } from '../../lib/types.ts';
import { BrandWordmark } from '../../components/Brand.tsx';
import { OrderStatusLabel } from '../../components/StatusText.tsx';
import { AdminOrdersTab } from './AdminOrdersTab.tsx';
import { AdminServicesTab } from './AdminServicesTab.tsx';
import { AdminPortfolioTab } from './AdminPortfolioTab.tsx';
import { AdminContentTab } from './AdminContentTab.tsx';

type AdminTab = 'overview' | 'orders' | 'services' | 'portfolio' | 'content';

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
  onPublicDataChanged: () => void;
}

const NAV_TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'orders', label: 'Pesanan', icon: ClipboardList },
  { id: 'services', label: 'Layanan', icon: Briefcase },
  { id: 'portfolio', label: 'Portofolio', icon: FolderKanban },
  { id: 'content', label: 'Konten', icon: FileText },
];

export function AdminDashboardPage({
  onNavigate,
  onPublicDataChanged,
}: AdminDashboardPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [adminError, setAdminError] = useState('');
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAdminError('');
      setIsAdminVerified(false);
      setAuthReady(true);

      if (nextUser) {
        try {
          const res = await authFetch('/api/admin/me');
          if (res.ok) {
            setIsAdminVerified(true);
          } else {
            const data = await res.json().catch(() => ({}));
            setAdminError(
              data.error || 'Akun ini tidak memiliki akses administrator.',
            );
          }
        } catch {
          setAdminError('Tidak dapat memverifikasi sesi administrator.');
        }
      }
    });
    return () => unsub();
  }, []);

  const loadOverview = async () => {
    setLoadingOverview(true);
    try {
      const res = await authFetch('/api/admin/overview');
      if (res.ok) {
        const data = await res.json();
        setOverview(data);
      }
    } finally {
      setLoadingOverview(false);
    }
  };

  useEffect(() => {
    if (isAdminVerified && tab === 'overview') {
      loadOverview();
    }
  }, [isAdminVerified, tab]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAdminError('');
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'auth/popup-blocked') {
        setAdminError(
          'Popup login diblokir oleh browser. Izinkan popup untuk situs ini lalu coba lagi.',
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setAdminError('Jendela login Google ditutup sebelum selesai. Silakan coba lagi.');
      } else if (code === 'auth/unauthorized-domain') {
        const host = window.location.hostname;
        setAdminError(
          `Domain "${host}" belum diizinkan di Firebase Authentication (Authorized domains). Tambahkan domain tersebut di Firebase Console.`,
        );
      } else if (code === 'auth/operation-not-allowed') {
        setAdminError(
          'Provider Google Sign-In belum diaktifkan di Firebase Console (Authentication → Sign-in method).',
        );
      } else if (code === 'auth/network-request-failed') {
        setAdminError('Koneksi ke layanan login Google gagal. Periksa internet Anda lalu coba lagi.');
      } else {
        setAdminError(
          code
            ? `Login Google gagal (${code}). Pastikan popup diizinkan dan domain terdaftar di Firebase.`
            : 'Login Google dibatalkan atau diblokir. Silakan coba lagi.',
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-sm text-[#64748B]">
        Memeriksa autentikasi...
      </div>
    );
  }

  if (!user || !isAdminVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
        <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-xl p-8 space-y-6">
          <div className="flex items-center justify-between">
            <BrandWordmark />
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#172033] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Situs</span>
            </button>
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold text-[#172033]">
              Dasbor Admin
            </h1>
            <p className="mt-2 text-sm text-[#64748B]">
              Masuk dengan akun Google pemilik yang berwenang untuk mengelola layanan, harga, portofolio, pesanan pelanggan, dan konten situs.
            </p>
          </div>

          {adminError && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-2.5 text-sm text-[#B91C1C]"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{adminError}</span>
            </div>
          )}

          {!user ? (
            <button
              type="button"
              onClick={handleSignIn}
              disabled={signingIn}
              className="w-full px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {signingIn ? 'Membuka Login...' : 'Masuk dengan Google'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => logOut()}
              className="w-full px-5 py-2.5 text-sm font-medium text-[#172033] border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
            >
              Keluar ({user.email})
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#E2E8F0] flex flex-col justify-between">
        <div>
          <div className="h-16 px-5 border-b border-[#E2E8F0] flex items-center justify-between">
            <BrandWordmark />
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-xs font-medium text-[#64748B] hover:text-[#172033] lg:hidden cursor-pointer"
            >
              Lihat Situs
            </button>
          </div>

          <nav
            aria-label="Menu admin"
            className="p-3 flex lg:flex-col gap-1 overflow-x-auto"
          >
            {NAV_TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#EFF6FF] text-[#2563EB]'
                      : 'text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-[#E2E8F0] space-y-2">
          <div className="text-xs text-[#64748B] truncate">{user.email}</div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex-1 px-3 py-1.5 text-xs font-medium text-[#172033] border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
            >
              Lihat Situs
            </button>
            <button
              type="button"
              onClick={() => logOut()}
              aria-label="Keluar"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#DC2626] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Konten Utama */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        {tab === 'overview' && (
          <div className="space-y-8">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#172033]">
                Ringkasan Dasbor
              </h1>
              <p className="text-sm text-[#64748B]">
                Ringkasan langsung permintaan pelanggan, pesanan, dan status proyek.
              </p>
            </div>

            {loadingOverview && !overview ? (
              <p className="text-sm text-[#64748B]">Memuat ringkasan...</p>
            ) : overview ? (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-5 bg-white border border-[#E2E8F0] rounded-xl">
                    <p className="text-xs font-medium text-[#64748B]">Total Permintaan</p>
                    <p className="mt-2 font-mono text-2xl font-semibold text-[#172033] tabular-nums">
                      {overview.metrics.totalInquiries}
                    </p>
                  </div>
                  <div className="p-5 bg-white border border-[#E2E8F0] rounded-xl">
                    <p className="text-xs font-medium text-[#64748B]">Total Pesanan</p>
                    <p className="mt-2 font-mono text-2xl font-semibold text-[#172033] tabular-nums">
                      {overview.metrics.totalOrders}
                    </p>
                  </div>
                  <div className="p-5 bg-white border border-[#E2E8F0] rounded-xl">
                    <p className="text-xs font-medium text-[#64748B]">Proyek Aktif</p>
                    <p className="mt-2 font-mono text-2xl font-semibold text-[#2563EB] tabular-nums">
                      {overview.metrics.activeProjects}
                    </p>
                  </div>
                  <div className="p-5 bg-white border border-[#E2E8F0] rounded-xl">
                    <p className="text-xs font-medium text-[#64748B]">Proyek Selesai</p>
                    <p className="mt-2 font-mono text-2xl font-semibold text-[#16A34A] tabular-nums">
                      {overview.metrics.completedProjects}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                      <h2 className="font-display text-base font-semibold text-[#172033]">
                        Pesanan Terbaru
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTab('orders')}
                        className="text-xs font-medium text-[#2563EB] cursor-pointer"
                      >
                        Lihat semua
                      </button>
                    </div>
                    <div className="divide-y divide-[#E2E8F0]">
                      {overview.recentOrders.length === 0 ? (
                        <p className="p-5 text-sm text-[#64748B]">Belum ada pesanan.</p>
                      ) : (
                        overview.recentOrders.map((o) => (
                          <div key={o.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#172033] truncate">
                                {o.serviceTitle}
                              </p>
                              <p className="text-xs text-[#64748B] truncate">
                                {o.orderCode} · {o.customerName}
                              </p>
                            </div>
                            <OrderStatusLabel status={o.status} />
                          </div>
                        ))
                      )}
                    </div>
                  </section>

                  <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E2E8F0]">
                      <h2 className="font-display text-base font-semibold text-[#172033]">
                        Permintaan Terbaru
                      </h2>
                    </div>
                    <div className="divide-y divide-[#E2E8F0]">
                      {overview.recentInquiries.length === 0 ? (
                        <p className="p-5 text-sm text-[#64748B]">Belum ada permintaan.</p>
                      ) : (
                        overview.recentInquiries.map((inq) => (
                          <div key={inq.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#172033] truncate">
                                {inq.customerName}
                              </p>
                              <p className="text-xs text-[#64748B] truncate">
                                {inq.categoryName} · {inq.email}
                              </p>
                            </div>
                            <span className="text-xs text-[#64748B] whitespace-nowrap tabular-nums">
                              {new Date(inq.createdAt).toLocaleDateString('id-ID')}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                </div>
              </>
            ) : null}
          </div>
        )}

        {tab === 'orders' && <AdminOrdersTab onMutated={loadOverview} />}
        {tab === 'services' && <AdminServicesTab onMutated={onPublicDataChanged} />}
        {tab === 'portfolio' && <AdminPortfolioTab onMutated={onPublicDataChanged} />}
        {tab === 'content' && <AdminContentTab onMutated={onPublicDataChanged} />}
      </main>
    </div>
  );
}
