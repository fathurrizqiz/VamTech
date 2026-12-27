import { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import { ORDER_STATUSES, type OrderRecord, type OrderStatus } from '../../lib/types.ts';
import { OrderStatusLabel } from '../../components/StatusText.tsx';
import {
  buildWhatsappUrl,
  formatIdr,
  getOrderStatusLabel,
  isSafeHttpUrl,
} from '../../lib/validation.ts';

interface AdminOrdersTabProps {
  onMutated: () => void;
}

export function AdminOrdersTab({ onMutated }: AdminOrdersTabProps) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Edit state
  const [editStatus, setEditStatus] = useState<OrderStatus>('New Inquiry');
  const [editQuote, setEditQuote] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [historyNote, setHistoryNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadOrders = async (filter = statusFilter) => {
    setLoading(true);
    try {
      const qs = filter && filter !== 'all' ? `?status=${encodeURIComponent(filter)}` : '';
      const res = await authFetch(`/api/admin/orders${qs}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const openOrder = async (orderId: number) => {
    setDetailLoading(true);
    setFeedback('');
    try {
      const res = await authFetch(`/api/admin/orders/${orderId}`);
      if (res.ok) {
        const data = await res.json();
        const o: OrderRecord = data.order;
        setSelectedOrder(o);
        setEditStatus(o.status);
        setEditQuote(o.quotedPrice ? String(o.quotedPrice) : '');
        setEditNotes(o.internalNotes || '');
        setHistoryNote('');
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectedOrder) return;
    setSaving(true);
    setFeedback('');
    try {
      const parsedQuote = editQuote.trim() ? Number(editQuote.replace(/\D/g, '')) : null;
      const res = await authFetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: editStatus,
          quotedPrice: Number.isFinite(parsedQuote) ? parsedQuote : null,
          internalNotes: editNotes,
          historyNote: historyNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || 'Pesanan belum dapat diperbarui.');
        return;
      }
      setSelectedOrder(data.order);
      setHistoryNote('');
      setFeedback('Pesanan diperbarui.');
      await loadOrders(statusFilter);
      onMutated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#172033]">Pesanan &amp; Permintaan</h2>
          <p className="text-sm text-[#64748B]">
            Tinjau permintaan masuk, periksa spesifikasi server, perbarui status, dan balas lewat WhatsApp.
          </p>
        </div>
      </div>

      {/* Filter status */}
      <div
        role="tablist"
        aria-label="Filter pesanan berdasarkan status"
        className="flex items-center gap-1 p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg overflow-x-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === 'all'}
          onClick={() => setStatusFilter('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            statusFilter === 'all' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B]'
          }`}
        >
          Semua
        </button>
        {ORDER_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            role="tab"
            aria-selected={statusFilter === st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              statusFilter === st ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B]'
            }`}
          >
            {getOrderStatusLabel(st)}
          </button>
        ))}
      </div>

      {/* Tabel */}
      <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl bg-white">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#64748B]">Memuat pesanan...</div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            Belum ada pesanan untuk status ini.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                <th className="py-3 px-4">Kode</th>
                <th className="py-3 px-4">Pelanggan</th>
                <th className="py-3 px-4 hidden md:table-cell">Layanan</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 hidden lg:table-cell text-right">Biaya</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3.5 px-4 font-mono text-xs font-medium text-[#172033] tabular-nums whitespace-nowrap">
                    {order.orderCode}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-[#172033]">{order.customerName}</div>
                    <div className="text-xs text-[#64748B]">{order.email}</div>
                  </td>
                  <td className="py-3.5 px-4 hidden md:table-cell">
                    <div className="text-[#172033]">{order.serviceTitle}</div>
                    <div className="text-xs text-[#64748B]">{order.categoryName}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <OrderStatusLabel status={order.status} />
                  </td>
                  <td className="py-3.5 px-4 hidden lg:table-cell text-right font-mono text-xs text-[#172033] tabular-nums">
                    {order.quotedPrice ? formatIdr(order.quotedPrice) : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openOrder(order.id)}
                      className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                    >
                      Kelola
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Panel Detail Pesanan */}
      {(selectedOrder || detailLoading) && (
        <div
          className="fixed inset-0 z-50 bg-[#172033]/50 flex justify-end"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white w-full max-w-xl h-full overflow-y-auto border-l border-[#E2E8F0] p-6 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {detailLoading && !selectedOrder ? (
              <p className="text-sm text-[#64748B]">Memuat detail pesanan...</p>
            ) : selectedOrder ? (
              <>
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
                  <div>
                    <p className="font-mono text-xs text-[#64748B] tabular-nums">
                      {selectedOrder.orderCode}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#172033]">
                      {selectedOrder.serviceTitle}
                    </h3>
                    <div className="mt-1.5">
                      <OrderStatusLabel status={selectedOrder.status} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    aria-label="Tutup panel pesanan"
                    className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#172033] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Info Pelanggan */}
                <div className="space-y-2 text-sm">
                  <h4 className="font-semibold text-[#172033]">Informasi Pelanggan</h4>
                  <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg space-y-1.5">
                    <p><span className="text-[#64748B]">Nama:</span> {selectedOrder.customerName}</p>
                    <p><span className="text-[#64748B]">Email:</span> {selectedOrder.email}</p>
                    <p><span className="text-[#64748B]">WhatsApp:</span> {selectedOrder.whatsapp}</p>
                    <p><span className="text-[#64748B]">Anggaran:</span> {selectedOrder.budgetRange || '—'}</p>
                    <p><span className="text-[#64748B]">Target Selesai:</span> {selectedOrder.preferredDeadline || '—'}</p>
                  </div>
                  <a
                    href={buildWhatsappUrl(
                      selectedOrder.whatsapp,
                      `Halo ${selectedOrder.customerName}, terkait pesanan ${selectedOrder.orderCode} (${selectedOrder.serviceTitle}) di VampTech.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg mt-2"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Hubungi Pelanggan via WhatsApp</span>
                  </a>
                </div>

                {/* Deskripsi */}
                <div className="space-y-1.5 text-sm">
                  <h4 className="font-semibold text-[#172033]">Deskripsi Proyek</h4>
                  <p className="text-[#64748B] leading-relaxed whitespace-pre-wrap">
                    {selectedOrder.description}
                  </p>
                </div>

                {/* Spesifikasi Server */}
                {selectedOrder.serverDetails && (
                  <div className="p-4 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] space-y-2 text-xs">
                    <h4 className="text-sm font-semibold text-[#172033]">
                      Spesifikasi Server &amp; Deployment
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-[#334155]">
                      <div><strong>Framework:</strong> {selectedOrder.serverDetails.applicationFramework}</div>
                      <div><strong>Bahasa:</strong> {selectedOrder.serverDetails.programmingLanguage}</div>
                      <div><strong>Penyedia:</strong> {selectedOrder.serverDetails.serverProvider}</div>
                      <div><strong>OS:</strong> {selectedOrder.serverDetails.operatingSystem}</div>
                      <div><strong>Domain:</strong> {selectedOrder.serverDetails.domainAvailability}</div>
                      <div><strong>Database:</strong> {selectedOrder.serverDetails.databaseType}</div>
                    </div>
                    {selectedOrder.serverDetails.repositoryUrl &&
                      isSafeHttpUrl(selectedOrder.serverDetails.repositoryUrl) && (
                        <div>
                          <strong>Repositori:</strong>{' '}
                          <a
                            href={selectedOrder.serverDetails.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#2563EB] underline"
                          >
                            {selectedOrder.serverDetails.repositoryUrl}
                          </a>
                        </div>
                      )}
                    <div className="pt-1 border-t border-[#BFDBFE]">
                      <strong>Kebutuhan:</strong> {selectedOrder.serverDetails.deploymentRequirements}
                    </div>
                  </div>
                )}

                {/* Form pembaruan */}
                <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
                  <h4 className="font-semibold text-sm text-[#172033]">Perbarui Pesanan</h4>

                  {feedback && (
                    <p className="text-xs font-medium text-[#16A34A]">{feedback}</p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="order-status-select" className="block text-xs font-medium text-[#172033] mb-1">
                        Status
                      </label>
                      <select
                        id="order-status-select"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                        className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {getOrderStatusLabel(st)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="order-quote-input" className="block text-xs font-medium text-[#172033] mb-1">
                        Biaya Penawaran (IDR)
                      </label>
                      <input
                        id="order-quote-input"
                        type="text"
                        value={editQuote}
                        onChange={(e) => setEditQuote(e.target.value)}
                        placeholder="contoh: 75000"
                        className="w-full px-3 py-2 text-sm font-mono border border-[#E2E8F0] rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="order-history-note" className="block text-xs font-medium text-[#172033] mb-1">
                      Catatan Status untuk Pelanggan (opsional)
                    </label>
                    <input
                      id="order-history-note"
                      type="text"
                      value={historyNote}
                      onChange={(e) => setHistoryNote(e.target.value)}
                      placeholder="contoh: Nginx selesai dikonfigurasi, sedang verifikasi SSL."
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                    />
                  </div>

                  <div>
                    <label htmlFor="order-internal-notes" className="block text-xs font-medium text-[#172033] mb-1">
                      Catatan Internal (khusus admin)
                    </label>
                    <textarea
                      id="order-internal-notes"
                      rows={3}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg cursor-pointer"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan Perubahan Pesanan'}
                  </button>
                </div>

                {/* Riwayat */}
                {selectedOrder.histories && selectedOrder.histories.length > 0 && (
                  <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                    <h4 className="font-semibold text-sm text-[#172033]">Riwayat Status</h4>
                    <div className="space-y-2.5">
                      {selectedOrder.histories.map((h) => (
                        <div key={h.id} className="text-xs border-b border-[#E2E8F0] pb-2">
                          <div className="flex items-center justify-between gap-2">
                            <OrderStatusLabel status={h.toStatus} />
                            <span className="text-[#64748B] tabular-nums">
                              {new Date(h.createdAt).toLocaleString('id-ID')}
                            </span>
                          </div>
                          <p className="mt-1 text-[#64748B]">{h.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
