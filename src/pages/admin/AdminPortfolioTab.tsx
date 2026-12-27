import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { PortfolioProject, ServiceCategory } from '../../lib/types.ts';
import { SafeImage } from '../../components/SafeImage.tsx';

interface AdminPortfolioTabProps {
  onMutated: () => void;
}

export function AdminPortfolioTab({ onMutated }: AdminPortfolioTabProps) {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PortfolioProject | null>(null);

  const [categoryId, setCategoryId] = useState(0);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [technologiesText, setTechnologiesText] = useState('');
  const [projectDate, setProjectDate] = useState('2026-12');
  const [projectUrl, setProjectUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [catRes, portRes] = await Promise.all([
        authFetch('/api/admin/categories'),
        authFetch('/api/admin/portfolio'),
      ]);
      if (catRes.ok) {
        const d = await catRes.json();
        setCategories(d.categories || []);
        if (!categoryId && d.categories?.[0]) setCategoryId(d.categories[0].id);
      }
      if (portRes.ok) {
        const d = await portRes.json();
        setProjects(d.portfolio || []);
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
    setTitle('');
    setDescription('');
    setThumbnailUrl('');
    setTechnologiesText('');
    setProjectDate('2026-12');
    setProjectUrl('');
    setIsFeatured(false);
    setIsPublished(true);
    setError('');
    setShowForm(true);
  };

  const openEdit = (p: PortfolioProject) => {
    setEditing(p);
    setCategoryId(p.categoryId);
    setTitle(p.title);
    setDescription(p.description);
    setThumbnailUrl(p.thumbnailUrl || '');
    setTechnologiesText((p.technologies || []).join(', '));
    setProjectDate(p.projectDate);
    setProjectUrl(p.projectUrl || '');
    setIsFeatured(p.isFeatured);
    setIsPublished(p.isPublished);
    setError('');
    setShowForm(true);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('Ukuran thumbnail maksimal 3MB.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Gagal membaca berkas.'));
        reader.readAsDataURL(file);
      });
      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unggah gagal.');
        return;
      }
      setThumbnailUrl(data.url);
    } catch {
      setError('Tidak dapat mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        categoryId,
        title: title.trim(),
        description: description.trim(),
        thumbnailUrl: thumbnailUrl.trim(),
        technologies: technologiesText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        projectDate: projectDate.trim(),
        projectUrl: projectUrl.trim(),
        isFeatured,
        isPublished,
      };
      const url = editing ? `/api/admin/portfolio/${editing.id}` : '/api/admin/portfolio';
      const method = editing ? 'PATCH' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Proyek belum dapat disimpan.');
        return;
      }
      setShowForm(false);
      await loadData();
      onMutated();
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: PortfolioProject) => {
    const res = await authFetch(`/api/admin/portfolio/${p.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    if (res.ok) {
      await loadData();
      onMutated();
    }
  };

  const handleDelete = async (p: PortfolioProject) => {
    const res = await authFetch(`/api/admin/portfolio/${p.id}`, { method: 'DELETE' });
    if (res.ok) {
      await loadData();
      onMutated();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#172033]">Manajemen Portofolio</h2>
          <p className="text-sm text-[#64748B]">
            Tambah proyek, unggah thumbnail, dan atur proyek yang dipublikasikan.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Proyek</span>
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-[#64748B] border border-[#E2E8F0] rounded-xl bg-white">
          Memuat portofolio...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <article key={p.id} className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col">
              <SafeImage
                src={p.thumbnailUrl}
                alt={p.title}
                fallbackLabel={p.categoryName}
                wrapperClassName="aspect-[4/3] w-full border-b border-[#E2E8F0]"
              />
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-xs text-[#64748B]">
                    {p.categoryName} · {p.projectDate}
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#172033] mt-1">
                    {p.title}
                  </h3>
                </div>
                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => togglePublish(p)}
                    className={`text-xs font-medium cursor-pointer ${
                      p.isPublished ? 'text-[#16A34A]' : 'text-[#64748B]'
                    }`}
                  >
                    {p.isPublished ? 'Dipublikasikan' : 'Draf'}
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={`Edit ${p.title}`}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      aria-label={`Hapus ${p.title}`}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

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
                {editing ? 'Edit Proyek' : 'Tambah Proyek'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Tutup formulir proyek"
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
                <label className="block text-xs font-medium text-[#172033] mb-1">Tanggal Proyek</label>
                <input
                  value={projectDate}
                  onChange={(e) => setProjectDate(e.target.value)}
                  placeholder="2026-12"
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172033] mb-1">Judul Proyek</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172033] mb-1">Deskripsi</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#172033]">Gambar Thumbnail</label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="/uploads/... atau https://..."
                  className="flex-1 min-w-0 px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E2E8F0] rounded-lg bg-[#F8FAFC] hover:bg-[#EFF6FF] cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Mengunggah...' : 'Unggah'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#172033] mb-1">
                  Teknologi (pisahkan koma)
                </label>
                <input
                  value={technologiesText}
                  onChange={(e) => setTechnologiesText(e.target.value)}
                  placeholder="React, PostgreSQL, Nginx"
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#172033] mb-1">
                  URL Proyek (opsional)
                </label>
                <input
                  type="url"
                  value={projectUrl}
                  onChange={(e) => setProjectUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>

            <div className="flex gap-5 text-xs text-[#172033]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                />
                <span>Publikasikan</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span>Tampilkan di Beranda</span>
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
                {saving ? 'Menyimpan...' : 'Simpan Proyek'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
