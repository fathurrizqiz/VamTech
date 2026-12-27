import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { FaqItem } from '../../lib/types.ts';

interface SettingRow {
  id: number;
  key: string;
  value: string;
  group: string;
  label: string;
}

interface AdminContentTabProps {
  onMutated: () => void;
}

export function AdminContentTab({ onMutated }: AdminContentTabProps) {
  const [settings, setSettings] = useState<SettingRow[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState('');

  const [newQ, setNewQ] = useState('');
  const [newA, setNewA] = useState('');
  const [newCat, setNewCat] = useState('Umum');
  const [addingFaq, setAddingFaq] = useState(false);

  const loadData = async () => {
    const [setRes, faqRes] = await Promise.all([
      authFetch('/api/admin/settings'),
      authFetch('/api/admin/faqs'),
    ]);
    if (setRes.ok) {
      const d = await setRes.json();
      setSettings(d.settings || []);
    }
    if (faqRes.ok) {
      const d = await faqRes.json();
      setFaqs(d.faqs || []);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateSettingLocal = (key: string, value: string) => {
    setSettings((prev) => prev.map((row) => (row.key === key ? { ...row, value } : row)));
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg('');
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          entries: settings.map((s) => ({ key: s.key, value: s.value })),
        }),
      });
      if (res.ok) {
        setSettingsMsg('Pengaturan situs berhasil disimpan.');
        onMutated();
      } else {
        setSettingsMsg('Pengaturan belum dapat disimpan.');
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddFaq = async (e: FormEvent) => {
    e.preventDefault();
    if (!newQ.trim() || !newA.trim()) return;
    setAddingFaq(true);
    try {
      const res = await authFetch('/api/admin/faqs', {
        method: 'POST',
        body: JSON.stringify({
          question: newQ.trim(),
          answer: newA.trim(),
          category: newCat.trim() || 'Umum',
          isPublished: true,
        }),
      });
      if (res.ok) {
        setNewQ('');
        setNewA('');
        await loadData();
        onMutated();
      }
    } finally {
      setAddingFaq(false);
    }
  };

  const handleDeleteFaq = async (id: number) => {
    const res = await authFetch(`/api/admin/faqs/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await loadData();
      onMutated();
    }
  };

  return (
    <div className="space-y-10">
      {/* Site Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="p-6 bg-white border border-[#E2E8F0] rounded-xl space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#172033]">
              Konten Situs &amp; Pengaturan Kontak
            </h2>
            <p className="text-sm text-[#64748B]">
              Ubah judul beranda, teks tentang kami, nomor WhatsApp, email, dan tautan media sosial.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer self-start"
          >
            {savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </div>

        {settingsMsg && (
          <p className="text-xs font-medium text-[#16A34A]">{settingsMsg}</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settings.map((row) => {
            const isLong = row.value.length > 90 || row.key.includes('subheadline') || row.key.startsWith('about_');
            return (
              <div key={row.key} className={isLong ? 'md:col-span-2' : ''}>
                <label className="block text-xs font-medium text-[#172033] mb-1">
                  {row.label || row.key}
                </label>
                {isLong ? (
                  <textarea
                    rows={2}
                    value={row.value}
                    onChange={(e) => updateSettingLocal(row.key, e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                ) : (
                  <input
                    value={row.value}
                    onChange={(e) => updateSettingLocal(row.key, e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                )}
              </div>
            );
          })}
        </div>
      </form>

      {/* Manajemen FAQ */}
      <div className="p-6 bg-white border border-[#E2E8F0] rounded-xl space-y-6">
        <div>
          <h2 className="font-display text-xl font-bold text-[#172033]">Manajemen FAQ</h2>
          <p className="text-sm text-[#64748B]">
            Tambah atau hapus pertanyaan yang ditampilkan di bagian FAQ beranda.
          </p>
        </div>

        <form onSubmit={handleAddFaq} className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              value={newQ}
              onChange={(e) => setNewQ(e.target.value)}
              placeholder="Pertanyaan"
              className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg"
            />
            <input
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="Kategori"
              className="px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <textarea
            required
            rows={2}
            value={newA}
            onChange={(e) => setNewA(e.target.value)}
            placeholder="Jawaban"
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg"
          />
          <button
            type="submit"
            disabled={addingFaq}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah FAQ</span>
          </button>
        </form>

        <div className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
          {faqs.map((item) => (
            <div key={item.id} className="py-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#64748B] mb-1">{item.category}</p>
                <p className="text-sm font-semibold text-[#172033]">{item.question}</p>
                <p className="text-sm text-[#64748B] mt-1">{item.answer}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteFaq(item.id)}
                aria-label={`Hapus FAQ ${item.question}`}
                className="w-8 h-8 shrink-0 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
