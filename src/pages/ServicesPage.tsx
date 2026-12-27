import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Container,
  Database,
  FileText,
  Globe,
  Layers,
  Layout,
  Lock,
  Palette,
  Presentation,
  QrCode,
  Search,
  Server,
  Sheet,
  Terminal,
  Wrench,
} from 'lucide-react';
import type { ServiceCategory, ServiceItem } from '../lib/types.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface ServicesPageProps {
  categories: ServiceCategory[];
  services: ServiceItem[];
  initialCategory?: string;
  onNavigate: (path: string) => void;
}

function getServiceIcon(slug: string, categorySlug?: string) {
  if (slug.includes('laravel') || slug.includes('nodejs')) return Terminal;
  if (slug.includes('static')) return Globe;
  if (slug.includes('vps')) return Server;
  if (slug.includes('database')) return Database;
  if (slug.includes('domain') || slug.includes('ssl')) return Lock;
  if (slug.includes('docker')) return Container;
  if (slug.includes('maintenance')) return Wrench;
  if (slug.includes('qr')) return QrCode;
  if (slug.includes('dashboard')) return BarChart3;
  if (slug.includes('excel') || slug.includes('forms')) return Sheet;
  if (slug.includes('presentation')) return Presentation;
  if (slug.includes('landing') || slug.includes('portfolio') || slug.includes('business-website')) return Layout;
  if (categorySlug === 'documents') return FileText;
  if (categorySlug === 'design') return Palette;
  if (categorySlug === 'server-deployment') return Server;
  return Layers;
}

export function ServicesPage({
  categories,
  services,
  initialCategory = 'all',
  onNavigate,
}: ServicesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((item) => {
      const catMatch =
        selectedCategory === 'all' || item.categorySlug === selectedCategory;
      const textMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        (item.categoryName ?? '').toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [services, selectedCategory, query]);

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const activeCategoryImage = filtered.find((s) => s.thumbnailUrl)?.thumbnailUrl ?? null;

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172033]">
            Katalog Layanan
          </h1>
          <p className="mt-3 text-base text-[#64748B] max-w-2xl">
            Jelajahi layanan digital praktis di enam kategori — mulai dari perapian skripsi dan menu QR hingga deployment Laravel, Node.js, Docker, dan VPS.
          </p>

          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter layanan berdasarkan kategori"
              className="flex items-center gap-1 p-1 bg-white border border-[#E2E8F0] rounded-lg overflow-x-auto"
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
                Semua ({services.length})
              </button>
              {categories.map((cat) => {
                const count = services.filter((s) => s.categoryId === cat.id).length;
                const active = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#64748B] hover:text-[#172033]'
                    }`}
                  >
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="service-search" className="sr-only">
                Cari layanan
              </label>
              <input
                id="service-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari layanan..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#172033] placeholder:text-[#64748B] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {activeCategoryObj && (
          <div className="mb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
            <div className="lg:col-span-8 space-y-2">
              <h2 className="font-display text-2xl font-bold text-[#172033]">
                {activeCategoryObj.name}
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#64748B] max-w-2xl">
                {activeCategoryObj.description}
              </p>
              {activeCategoryObj.slug === 'server-deployment' && (
                <p className="pt-2 text-xs text-[#334155]">
                  Biaya langganan VPS dan domain dibayarkan langsung oleh pelanggan. Jangan pernah mengirim password server atau private SSH key melalui formulir publik.
                </p>
              )}
            </div>
            {activeCategoryImage && (
              <div className="lg:col-span-4">
                <SafeImage
                  src={activeCategoryImage}
                  alt={activeCategoryObj.name}
                  wrapperClassName="aspect-[16/10] w-full rounded-lg border border-[#E2E8F0]"
                />
              </div>
            )}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="py-20 text-center border border-[#E2E8F0] rounded-xl bg-[#F8FAFC]">
            <p className="text-base font-medium text-[#172033]">Tidak ada layanan yang cocok.</p>
            <p className="mt-1 text-sm text-[#64748B]">Coba kata kunci lain atau tampilkan semua kategori.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setQuery('');
              }}
              className="mt-4 px-4 py-2 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((service) => {
              const Icon = getServiceIcon(service.slug, service.categorySlug);
              return (
                <article
                  key={service.id}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between hover:border-[#CBD5E1] transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#2563EB] shrink-0">
                        <Icon className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
                      </span>
                      <span className="text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                        {service.estimatedDelivery}
                      </span>
                    </div>

                    <p className="text-xs text-[#64748B] mb-1">{service.categoryName}</p>
                    <h3 className="font-display text-lg font-semibold text-[#172033]">
                      {service.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                      {service.shortDescription}
                    </p>

                    {service.features.length > 0 && (
                      <ul className="mt-4 space-y-1.5 text-xs text-[#64748B]">
                        {service.features.slice(0, 3).map((feat) => (
                          <li key={feat} className="truncate">
                            · {feat}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-[#64748B]">Mulai dari</p>
                      <p className="font-mono text-sm font-medium text-[#172033] tabular-nums">
                        {service.priceLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/services/${service.slug}`)}
                        className="px-3 py-1.5 text-xs font-medium text-[#172033] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:text-[#2563EB] border border-[#E2E8F0] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Detail
                      </button>
                      {service.isAvailable ? (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate(
                              `/contact?category=${service.categorySlug}&service=${service.slug}`,
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>Pesan</span>
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      ) : (
                        <span className="text-xs text-[#64748B]">Tutup</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
