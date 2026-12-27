import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { ServiceCategory, ServiceItem } from '../../lib/types.ts';

interface AdminServicesTabProps {
  onMutated: () => void;
}

export function AdminServicesTab({ onMutated }: AdminServicesTabProps) {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Service form state
  const [categoryId, setCategoryId] = useState<number>(0);
  const [name, setName] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [priceMin, setPriceMin] = useState('25000');
  const [priceMax, setPriceMax] = useState('');
  const [priceUnit, setPriceUnit] = useState('');
  const [estimatedDelivery, setEstimatedDelivery] = useState('1–3 hari');
  const [isServerService, setIsServerService] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [featuresText, setFeaturesText] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [catRes, svcRes] = await Promise.all([
        authFetch('/api/admin/categories'),
        authFetch('/api/admin/services'),
      ]);
      if (catRes.ok) {
        const d = await catRes.json();
        setCategories(d.categories || []);
        if (!categoryId && d.categories?.[0]) setCategoryId(d.categories[0].id);
      }
      if (svcRes.ok) {
        const d = await svcRes.json();
        setServices(d.services || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditing(null);
    setCategoryId(categories[0]?.id ?? 0);
    setName('');
    setShortDescription('');
    setDescription('');
    setPriceMin('25000');
    setPriceMax('');
    setPriceUnit('');
    setEstimatedDelivery('1–3 hari');
    setIsServerService(false);
    setIsFeatured(false);
    setIsAvailable(true);
    setFeaturesText('');
    setError('');
    setShowForm(true);
  };

  const openEdit = (svc: ServiceItem) => {
    setEditing(svc);
    setCategoryId(svc.categoryId);
    setName(svc.name);
    setShortDescription(svc.shortDescription);
    setDescription(svc.description);
    setPriceMin(String(svc.priceMin));
    setPriceMax(svc.priceMax ? String(svc.priceMax) : '');
    setPriceUnit(svc.priceUnit || '');
    setEstimatedDelivery(svc.estimatedDelivery);
    setIsServerService(svc.isServerService);
    setIsFeatured(svc.isFeatured);
    setIsAvailable(svc.isAvailable);
    setFeaturesText((svc.features || []).join('\n'));
    setError('');
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        categoryId,
        name: name.trim(),
        shortDescription: shortDescription.trim(),
        description: description.trim() || shortDescription.trim(),
        priceMin: Number(priceMin.replace(/\D/g, '')) || 0,
        priceMax: priceMax.trim() ? Number(priceMax.replace(/\D/g, '')) : null,
        priceUnit: priceUnit.trim(),
        estimatedDelivery: estimatedDelivery.trim(),
        isServerService,
        isFeatured,
        isAvailable,
        features: featuresText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
      };

      const url = editing ? `/api/admin/services/${editing.id}` : '/api/admin/services';
      const method = editing ? 'PATCH' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Layanan belum dapat disimpan.');
        return;
      }
      setShowForm(false);
      await loadData();
      onMutated();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (svc: ServiceItem) => {
    const res = await authFetch(`/api/admin/services/${svc.id}`, { method: 'DELETE' });
    if (res.ok) {
      await loadData();
      onMutated();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#172033]">Layanan &amp; Harga</h2>
          <p className="text-sm text-[#64748B]">
            Perbarui tarif layanan, kategori, deskripsi, dan ketersediaan di keenam kategori.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Layanan</span>
        </button>
      </div>

      <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl bg-white">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#64748B]">Memuat layanan...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                <th className="py-3 px-4">Layanan</th>
                <th className="py-3 px-4 hidden md:table-cell">Kategori</th>
                <th className="py-3 px-4 text-right">Harga</th>
                <th className="py-3 px-4 hidden sm:table-cell">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {services.map((svc) => (
                <tr key={svc.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-4 font-medium text-[#172033]">{svc.name}</td>
                  <td className="py-3 px-4 text-[#64748B] hidden md:table-cell">{svc.categoryName}</td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#172033] whitespace-nowrap">
                    {svc.priceLabel}
                  </td>
                  <td className="py-3 px-4 hidden sm:table-cell text-xs">
                    <span className={svc.isAvailable ? 'text-[#16A34A] font-medium' : 'text-[#64748B]'}>
                      {svc.isAvailable ? 'Tersedia' : 'Dijeda'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(svc)}
                      aria-label={`Edit ${svc.name}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(svc)}
                      aria-label={`Hapus ${svc.name}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-50 bg-[#172033]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowForm(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E2E8F0] rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h3 className="font-display text-lg font-bold text-[#172033]">
                {editing ? 'Edit Layanan' : 'Tambah Layanan'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Tutup formulir layanan"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && <p className="text-xs text-[#DC2626]">{error}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#172033] mb-1">Kategori</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172033] mb-1">Nama Layanan</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172033] mb-1">Harga Minimum (IDR)</label>
                <input
                  required
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172033] mb-1">Harga Maksimum (opsional)</label>
                <input
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172033] mb-1">Satuan (contoh: halaman)</label>
                <input
                  value={priceUnit}
                  onChange={(e) => setPriceUnit(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172033] mb-1">Estimasi Pengerjaan</label>
                <input
                  required
                  value={estimatedDelivery}
                  onChange={(e) => setEstimatedDelivery(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172033] mb-1">Deskripsi Singkat</label>
              <input
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172033] mb-1">Deskripsi Lengkap</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172033] mb-1">Fitur (satu per baris)</label>
              <textarea
                rows={3}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>

            <div className="flex flex-wrap gap-5 text-xs text-[#172033]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                />
                <span>Tersedia</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span>Tampilkan di Beranda</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isServerService}
                  onChange={(e) => setIsServerService(e.target.checked)}
                />
                <span>Tampilkan Disclaimer Server</span>
              </label>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm font-medium border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                {saving ? 'Menyimpan...' : 'Simpan Layanan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
