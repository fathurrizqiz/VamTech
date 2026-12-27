import { ArrowLeft, ArrowRight, Check, Clock, ShieldCheck } from 'lucide-react';
import type { ServiceItem } from '../lib/types.ts';
import { SafeImage } from '../components/SafeImage.tsx';

interface ServiceDetailPageProps {
  service?: ServiceItem;
  onNavigate: (path: string) => void;
}

const SERVER_DISCLAIMER_ITEMS = [
  'Biaya langganan VPS dan domain tidak termasuk dalam jasa.',
  'Biaya hosting pihak ketiga dibayarkan langsung oleh pelanggan.',
  'Performa server bergantung pada infrastruktur yang dipilih.',
  'Pemeliharaan server berkelanjutan memerlukan ruang lingkup terpisah.',
  'Tidak ada jaminan uptime kecuali disepakati dalam perjanjian layanan terpisah.',
];

export function ServiceDetailPage({ service, onNavigate }: ServiceDetailPageProps) {
  if (!service) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-[#172033]">Layanan tidak ditemukan</h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Layanan ini mungkin telah dihapus atau diubah namanya.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/services')}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Layanan</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <button
          type="button"
          onClick={() => onNavigate(`/services?category=${service.categorySlug}`)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#172033] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke {service.categoryName}</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Kolom deskripsi utama */}
          <div className="lg:col-span-8 space-y-10">
            <div>
              <p className="text-sm font-medium text-[#2563EB] mb-2">
                {service.categoryName}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172033] text-balance">
                {service.name}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#64748B] max-w-2xl">
                {service.description}
              </p>
            </div>

            <SafeImage
              src={service.thumbnailUrl}
              alt={service.name}
              priority
              fallbackLabel={service.name}
              wrapperClassName="aspect-[16/10] w-full rounded-xl border border-[#E2E8F0]"
            />

            {service.features.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-semibold text-[#172033] mb-4">
                  Yang Sudah Termasuk
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {service.features.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#172033] py-2 border-b border-[#E2E8F0]"
                    >
                      <Check
                        className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5"
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              {service.deliverables.length > 0 && (
                <section>
                  <h2 className="font-display text-lg font-semibold text-[#172033] mb-3">
                    Hasil yang Didapat
                  </h2>
                  <ul className="space-y-2 text-sm text-[#64748B]">
                    {service.deliverables.map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </section>
              )}

              {service.requirements.length > 0 && (
                <section>
                  <h2 className="font-display text-lg font-semibold text-[#172033] mb-3">
                    Kebutuhan dari Anda
                  </h2>
                  <ul className="space-y-2 text-sm text-[#64748B]">
                    {service.requirements.map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {service.isServerService && (
              <section className="p-6 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
                <div className="flex items-center gap-2 text-[#172033]">
                  <ShieldCheck className="w-5 h-5 text-[#2563EB]" strokeWidth={1.9} aria-hidden="true" />
                  <h2 className="font-display text-base font-semibold">
                    Keamanan &amp; Ketentuan Layanan
                  </h2>
                </div>
                <p className="text-sm text-[#64748B]">
                  Jangan pernah membagikan kata sandi server atau kunci privat SSH melalui formulir web publik. Setelah pesanan disetujui, kami mengatur akses sementara dengan hak akses minimal secara aman melalui WhatsApp.
                </p>
                <ul className="space-y-1.5 text-sm text-[#64748B] pt-1 border-t border-[#E2E8F0]">
                  {SERVER_DISCLAIMER_ITEMS.map((line) => (
                    <li key={line}>· {line}</li>
                  ))}
                </ul>
              </section>
            )}

            {service.faqs.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-semibold text-[#172033] mb-4">
                  FAQ Layanan
                </h2>
                <div className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
                  {service.faqs.map((item) => (
                    <div key={item.question} className="py-4">
                      <h3 className="text-sm font-semibold text-[#172033]">
                        {item.question}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Kartu Pesan Sticky */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="p-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-5">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Harga Mulai Dari</p>
                <p className="mt-1 font-mono text-2xl font-medium text-[#172033] tabular-nums">
                  {service.priceLabel}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Biaya akhir menyesuaikan kompleksitas dan ruang lingkup proyek.
                </p>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex items-center gap-2 text-sm text-[#172033]">
                <Clock className="w-4 h-4 text-[#2563EB]" strokeWidth={1.8} aria-hidden="true" />
                <span>Estimasi pengerjaan: {service.estimatedDelivery}</span>
              </div>

              {service.isAvailable ? (
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(`/contact?category=${service.categorySlug}&service=${service.slug}`)
                  }
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
                >
                  <span>Pesan Layanan Ini</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <p className="text-sm font-medium text-[#64748B] py-2 text-center border border-[#E2E8F0] rounded-lg bg-white">
                  Sedang Tidak Tersedia
                </p>
              )}

              <p className="text-xs text-center text-[#64748B]">
                Belum perlu pembayaran online saat ini. Ruang lingkup dikonfirmasi lewat WhatsApp.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
