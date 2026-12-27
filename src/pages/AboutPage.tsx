import { ArrowRight } from 'lucide-react';
import type { ServiceCategory, SiteSettingsMap } from '../lib/types.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface AboutPageProps {
  categories: ServiceCategory[];
  settings: SiteSettingsMap;
  onNavigate: (path: string) => void;
}

const PRINCIPLES = [
  {
    number: '01',
    title: 'Bahasa Jelas & Ruang Lingkup Pasti',
    body: 'Kami menyepakati hasil kerja, kisaran biaya, dan tenggat waktu sebelum pengerjaan dimulai — tanpa biaya tersembunyi.',
  },
  {
    number: '02',
    title: 'Keamanan Utama untuk Developer',
    body: 'Untuk kebutuhan VPS dan deployment, kami tidak pernah meminta kata sandi lewat formulir publik dan mengutamakan akses sementara.',
  },
  {
    number: '03',
    title: 'Siap Pakai Sehari-hari',
    body: 'Mulai dari daftar isi skripsi, menu QR kafe, hingga konfigurasi Docker Compose, hasil kerja mudah dirawat setelah serah terima.',
  },
  {
    number: '04',
    title: 'Komunikasi Langsung dengan Pemilik',
    body: 'Anda berdiskusi langsung dengan pihak yang mengerjakan pesanan sehingga respons cepat dan revisi tepat sasaran.',
  },
];

export function AboutPage({ categories, settings, onNavigate }: AboutPageProps) {
  const intro =
    settings['about_intro'] ||
    'VampTech adalah layanan digital mandiri yang hadir untuk memberikan solusi teknologi praktis dan andal tanpa kerumitan birokrasi agensi.';
  const vision =
    settings['about_vision'] ||
    'Menjadi mitra digital tepercaya bagi mahasiswa, developer, dan pelaku usaha lokal.';
  const mission =
    settings['about_mission'] ||
    'Menghasilkan dokumen akademik yang rapi, visual yang jelas, website responsif, otomatisasi praktis, dan deployment server yang aman dengan tarif terjangkau.';

  return (
    <div className="bg-white">
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-sm font-medium text-[#2563EB]">Tentang VampTech</p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172033] text-balance">
                Layanan digital personal dengan standar profesional.
              </h1>
              <p className="text-base leading-relaxed text-[#64748B]">{intro}</p>
            </div>
            <div className="lg:col-span-6">
              <SafeImage
                src="/src/assets/images/hero_vamptech_workspace_1798215619428.jpg"
                alt="Meja kerja studio VampTech"
                wrapperClassName="aspect-[16/10] w-full rounded-xl border border-[#E2E8F0]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 border-b border-[#E2E8F0]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="pt-6 border-t border-[#E2E8F0]">
            <h2 className="font-display text-xl font-semibold text-[#172033]">Visi</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#64748B]">{vision}</p>
          </div>
          <div className="pt-6 border-t border-[#E2E8F0]">
            <h2 className="font-display text-xl font-semibold text-[#172033]">Misi</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#64748B]">{mission}</p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 border-b border-[#E2E8F0]">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#172033] mb-10">
          Prinsip Kerja
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          {PRINCIPLES.map((item) => (
            <div key={item.number} className="pt-5 border-t border-[#E2E8F0]">
              <span className="font-mono text-xs font-medium text-[#2563EB] tabular-nums">
                {item.number}
              </span>
              <h3 className="mt-2 font-display text-lg font-semibold text-[#172033]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#172033]">
                Cakupan Layanan
              </h2>
              <p className="mt-2 text-sm text-[#64748B]">
                Enam lini layanan praktis untuk mahasiswa, developer, dan usaha kecil.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer self-start md:self-auto"
            >
              <span>Diskusikan Proyek Anda</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-5 bg-white border border-[#E2E8F0] rounded-xl"
              >
                <h3 className="font-display text-base font-semibold text-[#172033]">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">
                  {cat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
