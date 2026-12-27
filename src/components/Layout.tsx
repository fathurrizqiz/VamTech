import { useState, type ReactNode } from 'react';
import { Menu, MessageCircle, X, Mail, MapPin, ArrowUpRight } from 'lucide-react';
import { BrandWordmark } from './Brand.tsx';
import type { SiteSettingsMap } from '../lib/types.ts';
import { buildWhatsappUrl, isSafeHttpUrl } from '../lib/validation.ts';

interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  settings: SiteSettingsMap;
  children: ReactNode;
}

const NAV_ITEMS = [
  { label: 'Beranda', path: '/' },
  { label: 'Layanan', path: '/services' },
  { label: 'Portofolio', path: '/portfolio' },
  { label: 'Harga', path: '/pricing' },
  { label: 'Tentang', path: '/about' },
  { label: 'Kontak', path: '/contact' },
  { label: 'Tracking', path: '/track' },
];

export function PublicLayout({ currentPath, onNavigate, settings, children }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const waNumber = settings['whatsapp_number'] || '62895384223639';
  const waHref = buildWhatsappUrl(
    waNumber,
    'Halo VampTech, saya ingin berkonsultasi mengenai layanan digital.',
  );
  const contactEmail = settings['contact_email'] || 'ezzdarkrap@gmail.com';
  const locationText = settings['contact_location'] || 'Indonesia · Layanan Online Jarak Jauh';
  const tagline =
    settings['company_tagline'] ||
    'Solusi digital praktis dengan komunikasi jelas dan harga transparan.';

  const socials = [
    { label: 'Instagram', url: settings['social_instagram'] },
    { label: 'GitHub', url: settings['social_github'] },
    { label: 'LinkedIn', url: settings['social_linkedin'] },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url && isSafeHttpUrl(item.url)));

  const handleLink = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#172033]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/');
            }}
            className="focus-visible:outline-2 focus-visible:outline-offset-4 rounded-md"
            aria-label="Beranda VampTech"
          >
            <BrandWordmark />
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLink(item.path);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'text-[#172033] border-[#2563EB]'
                      : 'text-[#64748B] border-transparent hover:text-[#172033]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2E8F0] text-[#172033] hover:bg-[#F8FAFC] transition-colors"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-1"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.path);
                }}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive(item.path)
                    ? 'bg-[#EFF6FF] text-[#2563EB]'
                    : 'text-[#172033] hover:bg-[#F8FAFC]'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href="/track"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/track');
              }}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC]"
            >
              Lacak Pesanan
            </a>
            <div className="pt-3 mt-2 border-t border-[#E2E8F0]">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.9} />
                <span>Chat via WhatsApp</span>
              </a>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-4">
              <BrandWordmark />
              <p className="text-sm leading-relaxed text-[#64748B] max-w-sm">
                {tagline}
              </p>
              <div className="space-y-2 pt-1 text-sm text-[#64748B]">
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-2 hover:text-[#172033] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
                  <span>{contactEmail}</span>
                </a>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#2563EB]" strokeWidth={1.75} aria-hidden="true" />
                  <span>{locationText}</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-sm font-semibold text-[#172033]">Halaman</h3>
              <ul className="space-y-2 text-sm text-[#64748B]">
                {NAV_ITEMS.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLink(item.path);
                      }}
                      className="hover:text-[#172033] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-sm font-semibold text-[#172033]">Bantuan</h3>
              <ul className="space-y-2 text-sm text-[#64748B]">
                <li>
                  <a
                    href="/services?category=server-deployment"
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink('/services?category=server-deployment');
                    }}
                    className="hover:text-[#172033] transition-colors"
                  >
                    Server &amp; Deployment
                  </a>
                </li>
                <li>
                  <a
                    href="/track"
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink('/track');
                    }}
                    className="hover:text-[#172033] transition-colors"
                  >
                    Lacak Pesanan
                  </a>
                </li>
                <li>
                  <a
                    href="/admin"
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink('/admin');
                    }}
                    className="hover:text-[#172033] transition-colors"
                  >
                    Dashboard Admin
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-[#172033]">Terhubung</h3>
              <div className="flex flex-col items-start gap-2 text-sm text-[#64748B]">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#172033] transition-colors"
                >
                  <span>Konsultasi WhatsApp</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                {socials.map((soc) => (
                  <a
                    key={soc.label}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#172033] transition-colors"
                  >
                    <span>{soc.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#64748B]">
            <p>&copy; {new Date().getFullYear()} VampTech — Layanan Digital &amp; Teknologi. Seluruh hak dilindungi.</p>
            <p>Harga dapat berubah sesuai tingkat kerumitan proyek.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
