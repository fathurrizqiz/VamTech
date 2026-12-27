import { ArrowRight, Info } from 'lucide-react';
import type { ServiceCategory, ServiceItem } from '../lib/types.ts';

interface PricingPageProps {
  categories: ServiceCategory[];
  services: ServiceItem[];
  onNavigate: (path: string) => void;
}

export function PricingPage({ categories, services, onNavigate }: PricingPageProps) {
  return (
    <div className="bg-white">
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172033]">
            Harga Transparan
          </h1>
          <p className="mt-3 text-base text-[#64748B] max-w-2xl">
            Tarif layanan awal dalam Rupiah (IDR). Biaya dapat menyesuaikan panjang dokumen, tingkat kerumitan desain, jumlah revisi, atau kebutuhan infrastruktur teknis.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-14">
        {categories.map((cat) => {
          const items = services.filter((s) => s.categoryId === cat.id);
          if (items.length === 0) return null;
          return (
            <div key={cat.id} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#172033]">
                    {cat.name}
                  </h2>
                  <p className="mt-1 text-sm text-[#64748B]">{cat.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(`/services?category=${cat.slug}`)}
                  className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                >
                  Lihat detail kategori
                </button>
              </div>

              <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                      <th className="py-3 px-5">Layanan</th>
                      <th className="py-3 px-5 hidden md:table-cell">Estimasi Pengerjaan</th>
                      <th className="py-3 px-5 text-right">Tarif Awal</th>
                      <th className="py-3 px-5 text-right">Pesan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-sm">
                    {items.map((svc) => (
                      <tr key={svc.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="py-4 px-5">
                          <div className="font-medium text-[#172033]">{svc.name}</div>
                          <div className="text-xs text-[#64748B] mt-0.5 line-clamp-1">
                            {svc.shortDescription}
                          </div>
                        </td>
                        <td className="py-4 px-5 text-[#64748B] hidden md:table-cell tabular-nums whitespace-nowrap">
                          {svc.estimatedDelivery}
                        </td>
                        <td className="py-4 px-5 text-right font-mono font-medium text-[#172033] tabular-nums whitespace-nowrap">
                          {svc.priceLabel}
                        </td>
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate(`/contact?category=${cat.slug}&service=${svc.slug}`)
                            }
                            className="inline-flex items-center gap-1 text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                          >
                            <span>Pesan</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {cat.slug === 'server-deployment' && (
                <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-start gap-3 text-xs sm:text-sm text-[#172033]">
                  <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-[#334155]">
                    Biaya langganan VPS dan domain tidak termasuk. Biaya hosting pihak ketiga dibayarkan oleh pelanggan. Performa server bergantung pada infrastruktur yang dipilih, dan pemeliharaan rutin atau jaminan uptime memerlukan ruang lingkup terpisah.
                  </p>
                </div>
              )}
            </div>
          );
        })}

        <div className="pt-8 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#172033]">
              Butuh paket khusus atau ruang lingkup kustom?
            </h2>
            <p className="text-sm text-[#64748B]">
              Sampaikan tenggat waktu dan ringkasan kebutuhan Anda untuk estimasi biaya sebelum pengerjaan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Minta Penawaran Kustom</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
