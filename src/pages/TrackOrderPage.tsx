import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { OrderStatusLabel } from '../components/StatusText.tsx';
import { formatIdr } from '../lib/validation.ts';

interface TrackedOrder {
  orderCode: string;
  serviceTitle: string;
  status: string;
  preferredDeadline: string;
  quotedPrice: number | null;
  createdAt: string;
  updatedAt: string;
  histories: {
    id: number;
    toStatus: string;
    note: string;
    createdAt: string;
  }[];
}

export function TrackOrderPage() {
  const [orderCode, setOrderCode] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<TrackedOrder | null>(null);

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!orderCode.trim() || !email.trim()) {
      setError('Mohon masukkan kode pesanan dan alamat email yang digunakan saat pemesanan.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderCode: orderCode.trim(), email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Pesanan tidak ditemukan.');
        return;
      }
      setResult(data.order);
    } catch {
      setError('Tidak dapat terhubung ke server. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#172033]">
            Lacak Pesanan Anda
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#64748B]">
            Masukkan kode pesanan VampTech dan alamat email Anda untuk melihat perkembangan terbaru secara aman.
          </p>

          <form
            onSubmit={handleLookup}
            className="mt-8 p-6 bg-white border border-[#E2E8F0] rounded-xl grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
          >
            <div className="sm:col-span-5">
              <label
                htmlFor="track-code"
                className="block text-xs font-medium text-[#172033] mb-1.5"
              >
                Kode Pesanan
              </label>
              <input
                id="track-code"
                type="text"
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value)}
                placeholder="VT-2026-0001"
                className="w-full px-3 py-2 text-sm font-mono border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="track-email"
                className="block text-xs font-medium text-[#172033] mb-1.5"
              >
                Email Pelanggan
              </label>
              <input
                id="track-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Cek</span>
              </button>
            </div>
          </form>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#B91C1C]"
            >
              {error}
            </div>
          )}
        </div>
      </section>

      {result && (
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          <div className="p-6 border border-[#E2E8F0] rounded-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div>
                <p className="font-mono text-xs text-[#64748B] tabular-nums">{result.orderCode}</p>
                <h2 className="font-display text-xl font-bold text-[#172033]">
                  {result.serviceTitle}
                </h2>
              </div>
              <OrderStatusLabel status={result.status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#64748B]">Target Selesai</p>
                <p className="font-medium text-[#172033] tabular-nums mt-0.5">
                  {result.preferredDeadline || 'Akan dikonfirmasi'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Biaya Disepakati</p>
                <p className="font-mono font-medium text-[#172033] tabular-nums mt-0.5">
                  {result.quotedPrice ? formatIdr(result.quotedPrice) : 'Menunggu peninjauan'}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#172033]">Riwayat Status</h3>
            <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl">
              {result.histories.map((entry) => (
                <div key={entry.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <OrderStatusLabel status={entry.toStatus} />
                    <p className="mt-1 text-sm text-[#64748B]">{entry.note}</p>
                  </div>
                  <time className="text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                    {new Date(entry.createdAt).toLocaleString('id-ID')}
                  </time>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
