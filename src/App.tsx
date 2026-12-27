import { useCallback, useEffect, useState } from 'react';
import type { PublicBootstrapData } from './lib/types.ts';
import { PublicLayout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { ServiceDetailPage } from './pages/ServiceDetailPage.tsx';
import { PricingPage } from './pages/PricingPage.tsx';
import { PortfolioPage } from './pages/PortfolioPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { TrackOrderPage } from './pages/TrackOrderPage.tsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx';

function parseLocation() {
  return {
    pathname: window.location.pathname || '/',
    search: new URLSearchParams(window.location.search),
  };
}

export default function App() {
  const [loc, setLoc] = useState(parseLocation);
  const [data, setData] = useState<PublicBootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) throw new Error('Gagal memuat data situs.');
      const json: PublicBootstrapData = await res.json();
      setData(json);
      setLoadError('');
    } catch {
      setLoadError('Tidak dapat memuat data VampTech saat ini. Silakan muat ulang.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  useEffect(() => {
    const onPopState = () => setLoc(parseLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setLoc(parseLocation());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Admin dashboard uses its own focused layout
  if (loc.pathname === '/admin' || loc.pathname.startsWith('/admin/')) {
    return (
      <AdminDashboardPage
        onNavigate={navigate}
        onPublicDataChanged={fetchBootstrap}
      />
    );
  }

  const settings = data?.settings ?? {};
  const categories = data?.categories ?? [];
  const services = data?.services ?? [];
  const portfolio = data?.portfolio ?? [];
  const faqs = data?.faqs ?? [];

  let content = null;

  if (loading && !data) {
    content = (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-6">
        <div className="h-10 w-80 bg-[#F8FAFC] rounded-lg animate-pulse" />
        <div className="h-5 w-full max-w-xl bg-[#F8FAFC] rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
          <div className="h-48 bg-[#F8FAFC] rounded-xl animate-pulse" />
          <div className="h-48 bg-[#F8FAFC] rounded-xl animate-pulse" />
          <div className="h-48 bg-[#F8FAFC] rounded-xl animate-pulse" />
        </div>
      </div>
    );
  } else if (loadError && !data) {
    content = (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <p className="text-base font-medium text-[#172033]">{loadError}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            fetchBootstrap();
          }}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] cursor-pointer"
        >
          Coba Lagi
        </button>
      </div>
    );
  } else if (loc.pathname === '/') {
    content = (
      <HomePage
        categories={categories}
        services={services}
        portfolio={portfolio}
        faqs={faqs}
        settings={settings}
        onNavigate={navigate}
      />
    );
  } else if (loc.pathname === '/services') {
    content = (
      <ServicesPage
        categories={categories}
        services={services}
        initialCategory={loc.search.get('category') ?? 'all'}
        onNavigate={navigate}
      />
    );
  } else if (loc.pathname.startsWith('/services/')) {
    const slug = loc.pathname.slice('/services/'.length);
    const service = services.find((s) => s.slug === slug);
    content = <ServiceDetailPage service={service} onNavigate={navigate} />;
  } else if (loc.pathname === '/pricing') {
    content = (
      <PricingPage
        categories={categories}
        services={services}
        onNavigate={navigate}
      />
    );
  } else if (loc.pathname === '/portfolio') {
    content = (
      <PortfolioPage
        categories={categories}
        portfolio={portfolio}
        onNavigate={navigate}
      />
    );
  } else if (loc.pathname === '/about') {
    content = (
      <AboutPage
        categories={categories}
        settings={settings}
        onNavigate={navigate}
      />
    );
  } else if (loc.pathname === '/contact') {
    content = (
      <ContactPage
        categories={categories}
        services={services}
        settings={settings}
        initialCategorySlug={loc.search.get('category') ?? ''}
        initialServiceSlug={loc.search.get('service') ?? ''}
        onNavigate={navigate}
      />
    );
  } else if (loc.pathname === '/track') {
    content = <TrackOrderPage />;
  } else {
    content = (
      <HomePage
        categories={categories}
        services={services}
        portfolio={portfolio}
        faqs={faqs}
        settings={settings}
        onNavigate={navigate}
      />
    );
  }

  return (
    <PublicLayout
      currentPath={loc.pathname}
      onNavigate={navigate}
      settings={settings}
    >
      {content}
    </PublicLayout>
  );
}
