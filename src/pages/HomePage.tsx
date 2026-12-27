import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  MessageCircle,
} from 'lucide-react';
import type {
  FaqItem,
  PortfolioProject,
  ServiceCategory,
  ServiceItem,
  SiteSettingsMap,
} from '../lib/types.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface HomePageProps {
  categories: ServiceCategory[];
  services: ServiceItem[];
  portfolio: PortfolioProject[];
  faqs: FaqItem[];
  settings: SiteSettingsMap;
  onNavigate: (path: string) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_vamptech_workspace_1798215619428.jpg';

const WHY_ITEMS = [
  {
    title: 'Harga Terjangkau',
    body: 'Tarif awal transparan yang ramah untuk mahasiswa, organisasi kampus, dan pelaku usaha kecil.',
  },
  {
    title: 'Layanan Personal',
    body: 'Setiap proyek ditangani langsung oleh pemilik sehingga konteks dan detail tidak hilang di tengah jalan.',
  },
  {
    title: 'Komunikasi Jelas',
    body: 'Diskusi ruang lingkup lugas, target waktu realistis, dan pembaruan progres langsung lewat WhatsApp.',
  },
  {
    title: 'Solusi Fleksibel',
    body: 'Hasil dapat disesuaikan dengan pedoman kampus, identitas merek, atau spesifikasi server Anda.',
  },
  {
    title: 'Hasil Siap Pakai',
    body: 'Dokumen rapi, website cepat, dan deployment stabil tanpa kerumitan yang tidak diperlukan.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Pilih Layanan',
    body: 'Jelajahi kategori dan estimasi harga awal sesuai kebutuhan akademik, personal, developer, maupun bisnis.',
  },
  {
    step: '02',
    title: 'Kirim Permintaan',
    body: 'Isi formulir singkat berisi detail proyek, target deadline, serta spesifikasi server jika diperlukan.',
  },
  {
    step: '03',
    title: 'Konfirmasi via WhatsApp',
    body: 'Kami meninjau kebutuhan, menyepakati ruang lingkup, harga akhir, dan jadwal pengerjaan sebelum mulai.',
  },
  {
    step: '04',
    title: 'Kirim & Revisi',
    body: 'Terima file akhir atau aplikasi live lengkap dengan revisi minor dan catatan serah terima yang jelas.',
  },
];

export function HomePage({
  categories,
  services,
  portfolio,
  faqs,
  settings,
  onNavigate,
}: HomePageProps) {
  const [openFaqId, setOpenFaqId] = useState<number | null>(faqs[0]?.id ?? null);

  const heroHeadline = settings['hero_headline'] || 'Solusi Digital untuk Kebutuhan Anda.';
  const heroSubheadline =
    settings['hero_subheadline'] ||
    'VampTech membantu mahasiswa, organisasi kampus, developer, dan UMKM menyelesaikan kebutuhan dokumen, desain kreatif, website, otomasi, digitalisasi, hingga server deployment secara rapi dan terjangkau.';
  const primaryCta = settings['hero_primary_cta'] || 'Lihat Layanan';
  const secondaryCta = settings['hero_secondary_cta'] || 'Hubungi Kami';

  const featuredPortfolio = portfolio.filter((p) => p.isFeatured).slice(0, 4);
  const displayPortfolio = featuredPortfolio.length > 0 ? featuredPortfolio : portfolio.slice(0, 4);

  const popularServices = services.filter((s) => s.isFeatured && s.isAvailable).slice(0, 6);
  const displayPricing = popularServices.length > 0 ? popularServices : services.slice(0, 6);

  return (
    <div>
      {/* 1. Hero */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium mb-4">
                VampTech · Layanan Digital &amp; Teknologi
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-[#172033] text-balance">
                {heroHeadline}
              </h1>
              <p className="mt-5 text-base sm:text-[17px] leading-relaxed text-[#64748B] max-w-xl">
                {heroSubheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{primaryCta}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#172033] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#2563EB]" strokeWidth={1.9} aria-hidden="true" />
                  <span>{secondaryCta}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <SafeImage
                src={HERO_IMAGE}
                alt="Ruang kerja digital VampTech yang terang dan minimalis"
                priority
                fallbackLabel="Studio Digital VampTech"
                wrapperClassName="w-full h-72 sm:h-96 lg:h-full rounded-xl border border-[#E2E8F0]"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-mono text-2xl font-medium text-[#172033] tabular-nums">
                {categories.length} Kategori
              </p>
              <p className="mt-1 text-sm text-[#64748B]">Dokumen hingga Deployment VPS</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#172033] tabular-nums">
                {services.length} Layanan
              </p>
              <p className="mt-1 text-sm text-[#64748B]">Daftar harga awal yang jelas</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#172033] tabular-nums">
                Rp2.000+
              </p>
              <p className="mt-1 text-sm text-[#64748B]">Tarif awal ramah mahasiswa</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#172033] tabular-nums">
                Langsung 1:1
              </p>
              <p className="mt-1 text-sm text-[#64748B]">Koordinasi cepat via WhatsApp</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Kategori Layanan */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] text-balance">
                Kategori Layanan
              </h2>
              <p className="mt-2 text-[15px] text-[#64748B] max-w-2xl">
                Dukungan digital terarah bagi mahasiswa, organisasi kampus, developer, dan pelaku UMKM.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              <span>Lihat semua layanan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {categories.map((cat, index) => {
              const count = services.filter((s) => s.categoryId === cat.id).length;
              return (
                <article
                  key={cat.id}
                  className="pt-6 border-t border-[#E2E8F0] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums mb-3">
                      <span className="font-mono font-medium text-[#2563EB]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{count} layanan</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#172033]">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/services?category=${cat.slug}`)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#172033] hover:text-[#2563EB] transition-colors cursor-pointer"
                    >
                      <span>Jelajahi {cat.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Mengapa Memilih VampTech */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172033] text-balance">
                Mengapa Memilih VampTech
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#64748B]">
                Dirancang untuk Anda yang membutuhkan bantuan digital rapi dan terpercaya tanpa biaya agensi besar.
              </p>
            </div>
            <div className="lg:col-span-8 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
              {WHY_ITEMS.map((item) => (
                <div
                  key={item.title}
                  className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                >
                  <h3 className="sm:col-span-4 font-display text-base font-semibold text-[#172033]">
                    {item.title}
                  </h3>
                  <p className="sm:col-span-8 text-sm leading-relaxed text-[#64748B]">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Portofolio Unggulan */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Portofolio Pilihan
              </h2>
              <p className="mt-2 text-[15px] text-[#64748B]">
                Contoh hasil pengerjaan di bidang dokumen, desain, otomasi, digitalisasi, dan server deployment.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/portfolio')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              <span>Lihat semua portofolio</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {displayPortfolio.map((project) => (
              <article
                key={project.id}
                className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden flex flex-col"
              >
                <SafeImage
                  src={project.thumbnailUrl}
                  alt={project.title}
                  fallbackLabel={project.categoryName}
                  wrapperClassName="aspect-[4/3] w-full border-b border-[#E2E8F0]"
                />
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#64748B] mb-2">
                      <span>{project.categoryName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.projectDate}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#172033]">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                      {project.description}
                    </p>
                  </div>
                  {project.technologies.length > 0 && (
                    <p className="mt-4 pt-4 border-t border-[#E2E8F0] text-xs text-[#64748B]">
                      {project.technologies.join(' · ')}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Ringkasan Harga */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Paket Layanan Populer
              </h2>
              <p className="mt-2 text-[15px] text-[#64748B]">
                Harga di bawah merupakan panduan awal. Biaya akhir disepakati bersama sebelum pengerjaan dimulai.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/pricing')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              <span>Lihat daftar harga lengkap</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                  <th className="py-3.5 px-5">Layanan</th>
                  <th className="py-3.5 px-5 hidden sm:table-cell">Kategori</th>
                  <th className="py-3.5 px-5 hidden md:table-cell">Estimasi</th>
                  <th className="py-3.5 px-5 text-right">Harga Mulai</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {displayPricing.map((service) => (
                  <tr key={service.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-4 px-5 font-medium text-[#172033]">{service.name}</td>
                    <td className="py-4 px-5 text-[#64748B] hidden sm:table-cell">
                      {service.categoryName}
                    </td>
                    <td className="py-4 px-5 text-[#64748B] hidden md:table-cell tabular-nums">
                      {service.estimatedDelivery}
                    </td>
                    <td className="py-4 px-5 text-right font-mono font-medium text-[#172033] tabular-nums whitespace-nowrap">
                      {service.priceLabel}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/services/${service.slug}`)}
                        className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6. Alur Pemesanan */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-xl mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
              Cara Pemesanan
            </h2>
            <p className="mt-2 text-[15px] text-[#64748B]">
              Tanpa checkout rumit — diskusikan ruang lingkup dan biaya terlebih dahulu lewat WhatsApp.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="pt-5 border-t border-[#CBD5E1]">
                <span className="font-mono text-xs font-medium text-[#2563EB] tabular-nums">
                  {item.step}
                </span>
                <h3 className="mt-3 font-display text-base font-semibold text-[#172033]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Pertanyaan Umum (FAQ)
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#64748B]">
                Jawaban singkat mengenai estimasi harga, revisi, dan keamanan akses server untuk deployment.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
              >
                <span>Kirim Permintaan</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="lg:col-span-8 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
              {faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-display text-[15px] sm:text-base font-semibold text-[#172033]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 pr-8 text-sm leading-relaxed text-[#64748B]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
