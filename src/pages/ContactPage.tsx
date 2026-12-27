import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import type { ServiceCategory, ServiceItem, SiteSettingsMap } from '../lib/types.ts';
import {
  BUDGET_RANGES,
  buildWhatsappUrl,
  getOrderStatusLabel,
  isSafeHttpUrl,
  validateInquiryPayload,
} from '../lib/validation.ts';

interface ContactPageProps {
  categories: ServiceCategory[];
  services: ServiceItem[];
  settings: SiteSettingsMap;
  initialCategorySlug?: string;
  initialServiceSlug?: string;
  onNavigate: (path: string) => void;
}

interface SubmissionResult {
  orderCode: string;
  serviceTitle: string;
  categoryName: string;
  status: string;
  whatsappUrl: string;
}

export function ContactPage({
  categories,
  services,
  settings,
  initialCategorySlug = '',
  initialServiceSlug = '',
  onNavigate,
}: ContactPageProps) {
  const defaultCategory = useMemo(() => {
    if (initialCategorySlug) {
      const match = categories.find((c) => c.slug === initialCategorySlug);
      if (match) return match.id;
    }
    return categories[0]?.id ?? 0;
  }, [categories, initialCategorySlug]);

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [serviceCategoryId, setServiceCategoryId] = useState<number>(defaultCategory);
  const [serviceId, setServiceId] = useState<string>('');
  const [description, setDescription] = useState('');
  const [budgetRange, setBudgetRange] = useState<string>(BUDGET_RANGES[1]);
  const [preferredDeadline, setPreferredDeadline] = useState('');

  // Server & Deployment fields
  const [applicationFramework, setApplicationFramework] = useState('');
  const [programmingLanguage, setProgrammingLanguage] = useState('');
  const [serverProvider, setServerProvider] = useState('');
  const [operatingSystem, setOperatingSystem] = useState('Ubuntu 24.04 LTS');
  const [domainAvailability, setDomainAvailability] = useState('Sudah punya domain');
  const [databaseType, setDatabaseType] = useState('PostgreSQL');
  const [deploymentRequirements, setDeploymentRequirements] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmissionResult | null>(null);

  useEffect(() => {
    if (initialCategorySlug) {
      const foundCat = categories.find((c) => c.slug === initialCategorySlug);
      if (foundCat) setServiceCategoryId(foundCat.id);
    } else if (categories.length > 0 && serviceCategoryId === 0) {
      setServiceCategoryId(categories[0].id);
    }
  }, [categories, initialCategorySlug, serviceCategoryId]);

  useEffect(() => {
    if (initialServiceSlug) {
      const foundSvc = services.find((s) => s.slug === initialServiceSlug);
      if (foundSvc) {
        setServiceCategoryId(foundSvc.categoryId);
        setServiceId(String(foundSvc.id));
      }
    }
  }, [services, initialServiceSlug]);

  const categoryServices = useMemo(
    () => services.filter((s) => s.categoryId === serviceCategoryId && s.isAvailable),
    [services, serviceCategoryId],
  );

  const selectedCategory = categories.find((c) => c.id === serviceCategoryId);
  const isServerCategory = selectedCategory?.slug === 'server-deployment';

  const handleCategoryChange = (nextId: number) => {
    setServiceCategoryId(nextId);
    setServiceId('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const payload = {
      customerName,
      email,
      whatsapp,
      serviceCategoryId,
      serviceId: serviceId ? Number(serviceId) : null,
      description,
      budgetRange,
      preferredDeadline,
      isServerCategory,
      serverDetails: isServerCategory
        ? {
            applicationFramework,
            programmingLanguage,
            serverProvider,
            operatingSystem,
            domainAvailability,
            databaseType,
            deploymentRequirements,
            repositoryUrl: repositoryUrl.trim() || undefined,
          }
        : null,
    };

    const check = validateInquiryPayload(payload);
    if (!check.valid) {
      setErrors(check.errors);
      setFormError('Mohon periksa kembali kolom yang ditandai sebelum mengirim.');
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setFormError(data.error || 'Permintaan belum dapat dikirim. Silakan coba lagi.');
        return;
      }
      setSubmitted(data);
    } catch {
      setFormError('Terjadi gangguan jaringan. Periksa koneksi Anda lalu coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const waNumber = settings['whatsapp_number'] || '62895384223639';
  const waDirect = buildWhatsappUrl(
    waNumber,
    'Halo VampTech, saya ingin menanyakan layanan digital.',
  );
  const contactEmail = settings['contact_email'] || 'ezzdarkrap@gmail.com';
  const socials = [
    { label: 'Instagram', url: settings['social_instagram'] },
    { label: 'GitHub', url: settings['social_github'] },
    { label: 'LinkedIn', url: settings['social_linkedin'] },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url && isSafeHttpUrl(item.url)));

  return (
    <div className="bg-white">
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172033]">
            Kontak &amp; Pemesanan
          </h1>
          <p className="mt-3 text-base text-[#64748B] max-w-2xl">
            Kirimkan kebutuhan proyek Anda di bawah ini untuk mendapatkan kode pelacakan pesanan, lalu lanjutkan ke WhatsApp untuk konfirmasi biaya dan jadwal.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Sidebar kontak langsung */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="p-6 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-5">
              <h2 className="font-display text-lg font-semibold text-[#172033]">
                Saluran Langsung
              </h2>

              <a
                href={waDirect}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat via WhatsApp</span>
              </a>

              <div className="space-y-3 pt-2 border-t border-[#E2E8F0] text-sm">
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-center gap-2 text-[#172033] hover:text-[#2563EB]"
                >
                  <Mail className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                  <span>{contactEmail}</span>
                </a>
                {socials.map((soc) => (
                  <a
                    key={soc.label}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between text-[#64748B] hover:text-[#172033]"
                  >
                    <span>{soc.label}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-xl border border-[#E2E8F0] space-y-3">
              <div className="flex items-center gap-2 text-[#172033]">
                <ShieldCheck className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold">Keamanan Kredensial</h2>
              </div>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Untuk layanan Server &amp; Deployment, jangan pernah mencantumkan kata sandi server atau kunci privat SSH di formulir ini. Akses sementara diatur setelah pesanan dikonfirmasi.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/track')}
                className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer pt-1"
              >
                Sudah punya kode pesanan? Lacak status
              </button>
            </div>
          </aside>

          {/* Formulir Pemesanan */}
          <div className="lg:col-span-8">
            {submitted ? (
              <div className="p-8 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] space-y-5">
                <div className="flex items-center gap-3 text-[#16A34A]">
                  <CheckCircle2 className="w-7 h-7 shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#172033]">
                      Permintaan Diterima
                    </h2>
                    <p className="text-sm text-[#15803D]">
                      Pesanan Anda telah tersimpan dan diberikan kode pelacakan.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-white border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-[#64748B]">Kode Pesanan</p>
                    <p className="font-mono font-semibold text-[#172033] tabular-nums mt-0.5">
                      {submitted.orderCode}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Layanan</p>
                    <p className="font-medium text-[#172033] mt-0.5">{submitted.serviceTitle}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Status</p>
                    <p className="font-medium text-[#2563EB] mt-0.5">
                      {getOrderStatusLabel(submitted.status)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={submitted.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Lanjutkan di WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate('/track')}
                    className="px-4 py-2.5 text-sm font-medium text-[#172033] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    Lacak Pesanan
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(null);
                      setDescription('');
                      setDeploymentRequirements('');
                    }}
                    className="px-4 py-2.5 text-sm font-medium text-[#64748B] hover:text-[#172033] cursor-pointer"
                  >
                    Kirim Permintaan Lain
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="p-6 sm:p-8 rounded-xl border border-[#E2E8F0] bg-white space-y-6"
              >
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#172033]">
                    Formulir Permintaan Layanan
                  </h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Kolom bertanda * wajib diisi.
                  </p>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#B91C1C]"
                  >
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="customerName"
                      className="block text-sm font-medium text-[#172033] mb-1.5"
                    >
                      Nama Lengkap *
                    </label>
                    <input
                      id="customerName"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="contoh: Budi Santoso"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                    />
                    {errors['customerName'] && (
                      <p className="mt-1 text-xs text-[#DC2626]">{errors['customerName']}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-[#172033] mb-1.5"
                    >
                      Alamat Email *
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@contoh.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                    />
                    {errors['email'] && (
                      <p className="mt-1 text-xs text-[#DC2626]">{errors['email']}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="whatsapp"
                      className="block text-sm font-medium text-[#172033] mb-1.5"
                    >
                      Nomor WhatsApp *
                    </label>
                    <input
                      id="whatsapp"
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="0812-3456-7890"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                    />
                    {errors['whatsapp'] && (
                      <p className="mt-1 text-xs text-[#DC2626]">{errors['whatsapp']}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="preferredDeadline"
                      className="block text-sm font-medium text-[#172033] mb-1.5"
                    >
                      Target Selesai *
                    </label>
                    <input
                      id="preferredDeadline"
                      type="date"
                      value={preferredDeadline}
                      onChange={(e) => setPreferredDeadline(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                    />
                    {errors['preferredDeadline'] && (
                      <p className="mt-1 text-xs text-[#DC2626]">{errors['preferredDeadline']}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="serviceCategory"
                      className="block text-sm font-medium text-[#172033] mb-1.5"
                    >
                      Kategori Layanan *
                    </label>
                    <select
                      id="serviceCategory"
                      value={serviceCategoryId}
                      onChange={(e) => handleCategoryChange(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="serviceId"
                      className="block text-sm font-medium text-[#172033] mb-1.5"
                    >
                      Layanan Spesifik
                    </label>
                    <select
                      id="serviceId"
                      value={serviceId}
                      onChange={(e) => setServiceId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
                    >
                      <option value="">Konsultasi umum {selectedCategory?.name}</option>
                      {categoryServices.map((svc) => (
                        <option key={svc.id} value={String(svc.id)}>
                          {svc.name} ({svc.priceLabel})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="budgetRange"
                    className="block text-sm font-medium text-[#172033] mb-1.5"
                  >
                    Kisaran Anggaran
                  </label>
                  <select
                    id="budgetRange"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg bg-white focus:border-[#2563EB] focus:outline-none"
                  >
                    {BUDGET_RANGES.map((range) => (
                      <option key={range} value={range}>
                        {range}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Kebutuhan dinamis Server & Deployment */}
                {isServerCategory && (
                  <div
                    role="group"
                    aria-labelledby="server-details-heading"
                    className="p-5 sm:p-6 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4"
                  >
                    <div>
                      <h3
                        id="server-details-heading"
                        className="text-sm font-semibold text-[#172033]"
                      >
                        Detail Server &amp; Deployment
                      </h3>
                      <p className="mt-1 text-xs text-[#64748B]">
                        Jangan masukkan kata sandi atau kunci privat SSH di bawah ini. Akses dibagikan secara aman melalui kunci sementara setelah konfirmasi.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="applicationFramework"
                          className="block text-xs font-medium text-[#172033] mb-1"
                        >
                          Framework Aplikasi *
                        </label>
                        <input
                          id="applicationFramework"
                          type="text"
                          value={applicationFramework}
                          onChange={(e) => setApplicationFramework(e.target.value)}
                          placeholder="contoh: Laravel 12, Express, Vue 3"
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                        />
                        {errors['serverDetails.applicationFramework'] && (
                          <p className="mt-1 text-xs text-[#DC2626]">
                            {errors['serverDetails.applicationFramework']}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="programmingLanguage"
                          className="block text-xs font-medium text-[#172033] mb-1"
                        >
                          Bahasa Pemrograman *
                        </label>
                        <input
                          id="programmingLanguage"
                          type="text"
                          value={programmingLanguage}
                          onChange={(e) => setProgrammingLanguage(e.target.value)}
                          placeholder="contoh: PHP 8.3, Node.js 22"
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                        />
                        {errors['serverDetails.programmingLanguage'] && (
                          <p className="mt-1 text-xs text-[#DC2626]">
                            {errors['serverDetails.programmingLanguage']}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="serverProvider"
                          className="block text-xs font-medium text-[#172033] mb-1"
                        >
                          Penyedia Server *
                        </label>
                        <input
                          id="serverProvider"
                          type="text"
                          value={serverProvider}
                          onChange={(e) => setServerProvider(e.target.value)}
                          placeholder="contoh: DigitalOcean, Contabo, AWS"
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                        />
                        {errors['serverDetails.serverProvider'] && (
                          <p className="mt-1 text-xs text-[#DC2626]">
                            {errors['serverDetails.serverProvider']}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="operatingSystem"
                          className="block text-xs font-medium text-[#172033] mb-1"
                        >
                          Sistem Operasi *
                        </label>
                        <input
                          id="operatingSystem"
                          type="text"
                          value={operatingSystem}
                          onChange={(e) => setOperatingSystem(e.target.value)}
                          placeholder="contoh: Ubuntu 24.04 LTS, Debian 12"
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="domainAvailability"
                          className="block text-xs font-medium text-[#172033] mb-1"
                        >
                          Ketersediaan Domain *
                        </label>
                        <select
                          id="domainAvailability"
                          value={domainAvailability}
                          onChange={(e) => setDomainAvailability(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                        >
                          <option value="Sudah punya domain">Sudah punya domain</option>
                          <option value="Butuh saran setup domain">Butuh saran setup domain</option>
                          <option value="Hanya IP / Subdomain">Hanya IP / Subdomain</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="databaseType"
                          className="block text-xs font-medium text-[#172033] mb-1"
                        >
                          Jenis Database *
                        </label>
                        <select
                          id="databaseType"
                          value={databaseType}
                          onChange={(e) => setDatabaseType(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                        >
                          <option value="PostgreSQL">PostgreSQL</option>
                          <option value="MySQL">MySQL / MariaDB</option>
                          <option value="SQLite">SQLite</option>
                          <option value="Tidak ada (Statis)">Tidak ada (Statis)</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="repositoryUrl"
                        className="block text-xs font-medium text-[#172033] mb-1"
                      >
                        URL Repositori Proyek (opsional)
                      </label>
                      <input
                        id="repositoryUrl"
                        type="url"
                        value={repositoryUrl}
                        onChange={(e) => setRepositoryUrl(e.target.value)}
                        placeholder="https://github.com/username/proyek"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                      />
                      {errors['serverDetails.repositoryUrl'] && (
                        <p className="mt-1 text-xs text-[#DC2626]">
                          {errors['serverDetails.repositoryUrl']}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="deploymentRequirements"
                        className="block text-xs font-medium text-[#172033] mb-1"
                      >
                        Kebutuhan Deployment *
                      </label>
                      <textarea
                        id="deploymentRequirements"
                        rows={3}
                        value={deploymentRequirements}
                        onChange={(e) => setDeploymentRequirements(e.target.value)}
                        placeholder="contoh: Reverse proxy Nginx, SSL Let's Encrypt, Docker Compose, migrasi database..."
                        className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                      />
                      {errors['serverDetails.deploymentRequirements'] && (
                        <p className="mt-1 text-xs text-[#DC2626]">
                          {errors['serverDetails.deploymentRequirements']}
                        </p>
                      )}
                    </div>

                    <p className="text-[11px] text-[#64748B]">
                      Catatan: Biaya langganan VPS dan domain dibayar oleh pelanggan. Tidak ada jaminan uptime kecuali disepakati dalam perjanjian layanan terpisah.
                    </p>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-[#172033] mb-1.5"
                  >
                    Deskripsi Proyek *
                  </label>
                  <textarea
                    id="description"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Jelaskan secara singkat kebutuhan Anda, jumlah halaman, referensi desain, atau target yang diinginkan..."
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-lg focus:border-[#2563EB] focus:outline-none"
                  />
                  {errors['description'] && (
                    <p className="mt-1 text-xs text-[#DC2626]">{errors['description']}</p>
                  )}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-[#64748B]">
                    Pengiriman formulir menyimpan pesanan dan menyiapkan ringkasan WhatsApp siap kirim.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {submitting ? 'Mengirim Permintaan...' : 'Kirim Permintaan'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
