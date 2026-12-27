import { useMemo, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { PortfolioProject, ServiceCategory } from '../lib/types.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { isSafeHttpUrl } from '../lib/validation.ts';

interface PortfolioPageProps {
  categories: ServiceCategory[];
  portfolio: PortfolioProject[];
  onNavigate: (path: string) => void;
}

export function PortfolioPage({ categories, portfolio, onNavigate }: PortfolioPageProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return portfolio;
    return portfolio.filter((item) => item.categorySlug === selectedCategory);
  }, [portfolio, selectedCategory]);

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172033]">
            Portofolio
          </h1>
          <p className="mt-3 text-base text-[#64748B] max-w-2xl">
            Proyek yang telah selesai mencakup perapihan dokumen akademik, presentasi, dasbor otomatisasi, menu QR, pengembangan web, dan deployment server.
          </p>

          <div
            role="tablist"
            aria-label="Filter portofolio berdasarkan kategori"
            className="mt-8 inline-flex items-center gap-1 p-1 bg-white border border-[#E2E8F0] rounded-lg overflow-x-auto max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#64748B] hover:text-[#172033]'
              }`}
            >
              Semua Proyek
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {filtered.length === 0 ? (
          <div className="py-20 text-center border border-[#E2E8F0] rounded-xl bg-[#F8FAFC]">
            <p className="text-base font-medium text-[#172033]">
              Belum ada proyek terpublikasi di kategori ini.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="mt-4 px-4 py-2 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] cursor-pointer"
            >
              Tampilkan Semua Proyek
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((project) => (
              <article
                key={project.id}
                className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col hover:border-[#CBD5E1] transition-colors"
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
                    <h2 className="font-display text-lg font-semibold text-[#172033]">
                      {project.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B] line-clamp-3">
                      {project.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                    <span className="text-xs text-[#64748B] truncate">
                      {project.technologies.join(' · ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Lihat Proyek
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {activeProject && (
        <div
          className="fixed inset-0 z-50 bg-[#172033]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-modal-title"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="bg-white rounded-xl border border-[#E2E8F0] max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
              <div className="text-xs text-[#64748B]">
                {activeProject.categoryName} · {activeProject.projectDate}
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Tutup detail proyek"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#172033] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <SafeImage
              src={activeProject.thumbnailUrl}
              alt={activeProject.title}
              fallbackLabel={activeProject.title}
              wrapperClassName="aspect-[16/10] w-full border-b border-[#E2E8F0]"
            />
            <div className="p-6 space-y-4">
              <h2
                id="portfolio-modal-title"
                className="font-display text-2xl font-bold text-[#172033]"
              >
                {activeProject.title}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#64748B]">
                {activeProject.description}
              </p>
              {activeProject.technologies.length > 0 && (
                <div className="pt-3 border-t border-[#E2E8F0]">
                  <p className="text-xs font-semibold text-[#172033] mb-1">Alat &amp; Teknologi</p>
                  <p className="text-sm text-[#64748B]">
                    {activeProject.technologies.join(' · ')}
                  </p>
                </div>
              )}
              <div className="pt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const slug = activeProject.categorySlug;
                    setActiveProject(null);
                    onNavigate(`/contact?category=${slug}`);
                  }}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
                >
                  Pesan Proyek Serupa
                </button>
                {activeProject.projectUrl && isSafeHttpUrl(activeProject.projectUrl) && (
                  <a
                    href={activeProject.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#172033] border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC]"
                  >
                    <span>Kunjungi Proyek</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
