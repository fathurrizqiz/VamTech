import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  faqs,
  inquiries,
  orders,
  orderStatusHistories,
  portfolioProjects,
  serviceCategories,
  services,
  siteSettings,
} from './schema.ts';

const IMG_WORKSPACE = '/src/assets/images/hero_vamptech_workspace_1798215619428.jpg';
const IMG_QR_MENU = '/src/assets/images/portfolio_umkm_catalog_1798215620413.jpg';
const IMG_DASHBOARD = '/src/assets/images/portfolio_web_dashboard_1798215621401.jpg';
const IMG_PRESENTATION = '/src/assets/images/portfolio_presentation_design_1798215620230.jpg';
const IMG_SERVER = '/src/assets/images/portfolio_server_deployment_1798215620138.jpg';
const IMG_DOCS = '/src/assets/images/portfolio_academic_docs_1798215619727.jpg';

export async function runSeed(): Promise<void> {
  const categoryData = [
    {
      slug: 'documents',
      name: 'Dokumen',
      description:
        'Pengetikan, perapian format laporan akademik/skripsi, pembuatan CV rapi, dan konversi PDF untuk mahasiswa maupun profesional.',
      sortOrder: 1,
      isActive: true,
    },
    {
      slug: 'design',
      name: 'Desain Kreatif',
      description:
        'Desain slide presentasi, poster acara, banner promosi, dan infografis yang jelas untuk kebutuhan kampus dan UMKM.',
      sortOrder: 2,
      isActive: true,
    },
    {
      slug: 'web-development',
      name: 'Pengembangan Web',
      description:
        'Pembuatan landing page, portofolio pribadi, dan website bisnis yang responsif serta cepat diakses di ponsel maupun laptop.',
      sortOrder: 3,
      isActive: true,
    },
    {
      slug: 'automation',
      name: 'Otomasi',
      description:
        'Rumus Excel/Sheets otomatis, integrasi Google Forms, dan dashboard pelaporan ringan untuk menghemat pekerjaan manual.',
      sortOrder: 4,
      isActive: true,
    },
    {
      slug: 'digitalization',
      name: 'Digitalisasi',
      description:
        'Menu QR, katalog produk digital, profil bisnis, dan paket digitalisasi praktis yang ramah anggaran bagi pelaku UMKM.',
      sortOrder: 5,
      isActive: true,
    },
    {
      slug: 'server-deployment',
      name: 'Server & Deployment',
      description:
        'Bantuan deployment aplikasi, konfigurasi VPS, database, domain & SSL, Docker, serta troubleshooting untuk mahasiswa IT dan developer.',
      sortOrder: 6,
      isActive: true,
    },
  ];

  for (const cat of categoryData) {
    await db
      .insert(serviceCategories)
      .values(cat)
      .onConflictDoUpdate({
        target: serviceCategories.slug,
        set: {
          name: cat.name,
          description: cat.description,
          sortOrder: cat.sortOrder,
          isActive: cat.isActive,
          updatedAt: new Date(),
        },
      });
  }

  const allCategories = await db.select().from(serviceCategories);
  const catBySlug = new Map(allCategories.map((c) => [c.slug, c.id]));

  const reqCat = (slug: string) => {
    const id = catBySlug.get(slug);
    if (!id) throw new Error(`Kategori dengan slug tidak ditemukan: ${slug}`);
    return id;
  };

  const serviceData = [
    // DOKUMEN
    {
      categoryId: reqCat('documents'),
      slug: 'document-typing',
      name: 'Pengetikan Dokumen',
      shortDescription: 'Pengetikan ulang rapi dari hasil scan, foto halaman, atau tulisan tangan.',
      description:
        'Layanan pengetikan dokumen yang rapi dan teliti ke Microsoft Word atau Google Docs. Cocok untuk catatan kuliah, naskah cetak, surat administrasi, dan tugas mahasiswa yang membutuhkan format bersih.',
      priceLabel: 'Rp2.000/halaman',
      priceMin: 2000,
      priceMax: null,
      priceUnit: 'halaman',
      estimatedDelivery: '1–2 hari',
      thumbnailUrl: IMG_DOCS,
      features: [
        'Hasil rapi dalam format Word (.docx) atau Google Docs',
        'Font, spasi, dan struktur judul konsisten',
        'Pengecekan ulang salah ketik (typo)',
        'Bonus file ekspor PDF siap cetak',
      ],
      deliverables: ['File editable (.docx)', 'File PDF siap cetak'],
      requirements: ['Foto, hasil scan, atau catatan tulisan tangan yang jelas', 'Aturan font dan margin jika ada'],
      faqs: [
        {
          question: 'Bagaimana cara menghitung jumlah halaman?',
          answer: 'Jumlah halaman dihitung berdasarkan hasil akhir A4 dengan standar font 12pt dan spasi 1,5.',
        },
      ],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 1,
    },
    {
      categoryId: reqCat('documents'),
      slug: 'document-formatting',
      name: 'Format & Perapian Dokumen',
      shortDescription: 'Perapian makalah, laporan, proposal, dan skripsi sesuai pedoman kampus.',
      description:
        'Layanan tata letak dokumen akademik seperti makalah, laporan praktikum, proposal, dan skripsi. Mencakup daftar isi otomatis, daftar gambar/tabel, penomoran halaman Romawi & Arab, margin, serta kerapian sitasi.',
      priceLabel: 'Rp10.000–25.000',
      priceMin: 10000,
      priceMax: 25000,
      priceUnit: '',
      estimatedDelivery: '1–2 hari',
      thumbnailUrl: IMG_DOCS,
      features: [
        'Daftar isi, gambar, dan tabel otomatis',
        'Penomoran halaman campuran Romawi & Arab',
        'Pengaturan margin, spasi, dan hirarki bab',
        'Termasuk 1 kali revisi minor',
      ],
      deliverables: ['File .docx yang sudah diformat', 'File PDF siap cetak'],
      requirements: ['File draf dokumen', 'Pedoman penulisan kampus/organisasi (jika ada)'],
      faqs: [
        {
          question: 'Apakah mendukung nomor halaman berbeda antara cover dan isi bab?',
          answer: 'Ya. Kami mengatur section break di Word sehingga cover tetap tanpa nomor dan halaman awal/isi sesuai pedoman.',
        },
      ],
      isServerService: false,
      isFeatured: true,
      isAvailable: true,
      sortOrder: 2,
    },
    {
      categoryId: reqCat('documents'),
      slug: 'cv-creation',
      name: 'Pembuatan CV',
      shortDescription: 'CV bersih dan ramah ATS untuk mahasiswa, magang, maupun fresh graduate.',
      description:
        'Desain curriculum vitae minimalis dan mudah dibaca untuk kebutuhan lamaran kerja, magang, maupun beasiswa. Tersedia format teks ramah ATS atau tata letak modern dua kolom.',
      priceLabel: 'Rp25.000–50.000',
      priceMin: 25000,
      priceMax: 50000,
      priceUnit: '',
      estimatedDelivery: '1–2 hari',
      thumbnailUrl: IMG_DOCS,
      features: [
        'Hirarki informasi jelas dan ramah ATS',
        'Tipografi serta jarak baris seimbang',
        'File sumber editable (Word/Canva/Docs)',
        'Termasuk 1 kali revisi tata letak',
      ],
      deliverables: ['CV PDF resolusi tinggi', 'Dokumen sumber editable'],
      requirements: ['CV lama atau daftar pendidikan & pengalaman', 'Posisi yang dituju', 'Bahasa CV (Indonesia/Inggris)'],
      faqs: [
        {
          question: 'Apakah CV kompatibel dengan portal rekrutmen online?',
          answer: 'Ya. Versi ramah ATS menggunakan teks yang dapat diseleksi tanpa grafik bertumpuk agar terbaca bersih oleh sistem.',
        },
      ],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 3,
    },
    {
      categoryId: reqCat('documents'),
      slug: 'pdf-conversion',
      name: 'Konversi PDF',
      shortDescription: 'Konversi PDF ke Word, Excel, atau PowerPoint tanpa merusak tata letak.',
      description:
        'Konversi dokumen antarformat PDF, Word, Excel, dan gambar. Setiap tabel, daftar poin, dan judul dicek ulang secara manual setelah konversi agar tidak berantakan.',
      priceLabel: 'Rp5.000–15.000',
      priceMin: 5000,
      priceMax: 15000,
      priceUnit: '',
      estimatedDelivery: 'Hari yang sama – 1 hari',
      thumbnailUrl: IMG_DOCS,
      features: [
        'Pengecekan manual tata letak setelah konversi',
        'Perbaikan perataan tabel dan kolom',
        'Gabung, pisah, dan kompres ukuran PDF',
      ],
      deliverables: ['File editable hasil konversi (.docx/.xlsx/.pptx)', 'PDF terkompresi bila diperlukan'],
      requirements: ['File sumber', 'Format tujuan yang diinginkan'],
      faqs: [
        {
          question: 'Bisakah mengonversi PDF hasil scan?',
          answer: 'Bisa, tersedia OCR disertai pengecekan ulang manual tergantung kejelasan scan dan jumlah halaman.',
        },
      ],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 4,
    },

    // DESAIN KREATIF
    {
      categoryId: reqCat('design'),
      slug: 'presentation-design',
      name: 'Desain Presentasi',
      shortDescription: 'Slide terstruktur dan enak dilihat untuk seminar, sidang skripsi, dan pitch.',
      description:
        'Pembuatan slide PowerPoint, Google Slides, atau Canva dengan fokus pada kejelasan visual. Cocok untuk sidang skripsi, seminar kampus, laporan organisasi, dan presentasi bisnis kecil.',
      priceLabel: 'Rp25.000–100.000',
      priceMin: 25000,
      priceMax: 100000,
      priceUnit: '',
      estimatedDelivery: '2–4 hari',
      thumbnailUrl: IMG_PRESENTATION,
      features: [
        'Master slide dan palet warna seragam',
        'Penataan grafik dan diagram yang bersih',
        'Kepadatan teks nyaman dibaca audiens',
        'Maksimal 2 kali revisi minor',
      ],
      deliverables: ['File editable .pptx atau tautan Canva/Slides', 'Salinan PDF cadangan'],
      requirements: ['Poin materi atau teks mentah per slide', 'Preferensi warna/identitas instansi', 'Target jumlah slide'],
      faqs: [
        {
          question: 'Apakah saya bisa mengedit slide setelah selesai?',
          answer: 'Tentu. Anda mendapatkan file presentasi editable penuh agar mudah disesuaikan sebelum tampil.',
        },
      ],
      isServerService: false,
      isFeatured: true,
      isAvailable: true,
      sortOrder: 5,
    },
    {
      categoryId: reqCat('design'),
      slug: 'poster-design',
      name: 'Desain Poster',
      shortDescription: 'Poster tajam untuk acara kampus, webinar, workshop, dan promosi produk.',
      description:
        'Desain poster proporsional dan mudah dibaca, disiapkan baik untuk unggahan media sosial (Instagram/WhatsApp) maupun cetak ukuran A3/A4.',
      priceLabel: 'Rp15.000–30.000',
      priceMin: 15000,
      priceMax: 30000,
      priceUnit: '',
      estimatedDelivery: '1–2 hari',
      thumbnailUrl: IMG_PRESENTATION,
      features: [
        'Ekspor siap cetak (CMYK) & media sosial (RGB)',
        'Hirarki jelas untuk tanggal, lokasi, dan pendaftaran',
        'Penataan logo dan sponsor rapi',
      ],
      deliverables: ['PNG/JPG resolusi tinggi', 'PDF siap cetak'],
      requirements: ['Judul acara, tanggal, waktu, tempat', 'Logo atau foto pendukung', 'Ukuran cetak/digital'],
      faqs: [],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 6,
    },
    {
      categoryId: reqCat('design'),
      slug: 'banner-design',
      name: 'Desain Banner',
      shortDescription: 'Spanduk web, backdrop acara, dan X-banner dengan komposisi teks jelas.',
      description:
        'Desain banner horizontal maupun vertikal untuk stan kampus, backdrop seminar, toko ritel, maupun header situs web.',
      priceLabel: 'Rp25.000–50.000',
      priceMin: 25000,
      priceMax: 50000,
      priceUnit: '',
      estimatedDelivery: '1–3 hari',
      thumbnailUrl: IMG_PRESENTATION,
      features: [
        'Skala ukuran cetak siap kirim ke percetakan',
        'Tipografi mudah terbaca dari jarak jauh',
        'Bonus ukuran versi digital/web',
      ],
      deliverables: ['PDF siap cetak resolusi tinggi', 'PNG pratinjau web'],
      requirements: ['Ukuran panjang × lebar banner', 'Teks utama dan kontak', 'File logo brand'],
      faqs: [],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 7,
    },
    {
      categoryId: reqCat('design'),
      slug: 'infographic-design',
      name: 'Infografis',
      shortDescription: 'Ubah data, alur kerja, atau ringkasan riset menjadi panduan visual rapi.',
      description:
        'Infografis terstruktur yang menyederhanakan paragraf panjang, hasil survei, atau alur proses menjadi sajian visual yang cepat dipahami.',
      priceLabel: 'Rp20.000–40.000',
      priceMin: 20000,
      priceMax: 40000,
      priceUnit: '',
      estimatedDelivery: '2–3 hari',
      thumbnailUrl: IMG_PRESENTATION,
      features: [
        'Grafik dan diagram alur berbasis vektor bersih',
        'Spasi serta kode warna konsisten',
        'Optimal untuk laporan maupun media sosial',
      ],
      deliverables: ['PNG/JPG resolusi tinggi', 'PDF vektor'],
      requirements: ['Data atau ringkasan poin materi', 'Orientasi (potret/lanskap/persegi)'],
      faqs: [],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 8,
    },

    // PENGEMBANGAN WEB
    {
      categoryId: reqCat('web-development'),
      slug: 'starter-landing-page',
      name: 'Starter Landing Page',
      shortDescription: 'Website satu halaman responsif untuk mempromosikan layanan, acara, atau produk.',
      description:
        'Landing page modern berorientasi mobile untuk acara, proyek kampus, freelancer, maupun usaha lokal. Dibangun dengan struktur rapi, loading cepat, dan integrasi tombol WhatsApp.',
      priceLabel: 'Rp150.000',
      priceMin: 150000,
      priceMax: null,
      priceUnit: '',
      estimatedDelivery: '3–5 hari',
      thumbnailUrl: IMG_DASHBOARD,
      features: [
        'Tata letak responsif desktop dan mobile',
        'Bagian hero, layanan, bukti kerja, dan kontak',
        'Integrasi langsung tombol WhatsApp',
        'Meta tag SEO dasar',
      ],
      deliverables: ['Source code lengkap', 'Panduan deploy gratis (opsional)', '1 kali revisi konten minor'],
      requirements: ['Teks informasi bisnis/acara', 'Logo dan foto (jika ada)', 'Kontak aktif'],
      faqs: [
        {
          question: 'Apakah biaya domain dan hosting sudah termasuk?',
          answer: 'Biaya domain dan hosting berbayar terpisah. Halaman statis dapat dipasang di layanan gratis seperti Vercel, Netlify, atau GitHub Pages.',
        },
      ],
      isServerService: false,
      isFeatured: true,
      isAvailable: true,
      sortOrder: 9,
    },
    {
      categoryId: reqCat('web-development'),
      slug: 'personal-portfolio',
      name: 'Website Portofolio Pribadi',
      shortDescription: 'Halaman showcase rapi bagi mahasiswa, desainer, dan developer untuk melamar kerja.',
      description:
        'Situs portofolio personal yang menampilkan profil, keahlian, galeri proyek, tautan CV, dan formulir kontak dalam desain minimalis yang mudah dipindai rekruter.',
      priceLabel: 'Rp250.000',
      priceMin: 250000,
      priceMax: null,
      priceUnit: '',
      estimatedDelivery: '5–7 hari',
      thumbnailUrl: IMG_WORKSPACE,
      features: [
        'Bagian profil, keahlian, dan showcase proyek',
        'Galeri proyek dengan filter kategori',
        'Tautan unduh CV',
        'Responsif dan ringan diakses',
      ],
      deliverables: ['Source code website responsif lengkap', 'Bantuan panduan deployment'],
      requirements: ['Bio singkat dan CV', 'Deskripsi & tangkapan layar proyek', 'Tautan GitHub, LinkedIn, Email'],
      faqs: [],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 10,
    },
    {
      categoryId: reqCat('web-development'),
      slug: 'business-website',
      name: 'Website Bisnis',
      shortDescription: 'Website company profile atau UMKM multi-halaman dengan katalog layanan terstruktur.',
      description:
        'Website multi-halaman bagi usaha kecil, studio, dan organisasi mahasiswa dengan halaman Beranda, Layanan, Portofolio, Tentang, dan Kontak yang rapi.',
      priceLabel: 'Rp350.000–500.000',
      priceMin: 350000,
      priceMax: 500000,
      priceUnit: '',
      estimatedDelivery: '7–14 hari',
      thumbnailUrl: IMG_WORKSPACE,
      features: [
        'Hingga 5–6 halaman terstruktur',
        'Katalog layanan dan galeri proyek',
        'Formulir permintaan & integrasi WhatsApp',
        'SEO dasar & optimasi tampilan ponsel',
      ],
      deliverables: ['Source code siap produksi', 'Dokumentasi serah terima dasar', '2 kali revisi minor'],
      requirements: ['Teks profil perusahaan & branding', 'Daftar layanan dan harga', 'Saluran kontak'],
      faqs: [],
      isServerService: false,
      isFeatured: true,
      isAvailable: true,
      sortOrder: 11,
    },

    // OTOMASI
    {
      categoryId: reqCat('automation'),
      slug: 'excel-automation',
      name: 'Otomasi Excel / Sheets',
      shortDescription: 'Spreadsheet rapi lengkap dengan rumus otomatis, validasi data, dan ringkasan.',
      description:
        'Kurangi pencatatan manual dengan template Excel atau Google Sheets terstruktur menggunakan rumus XLOOKUP/INDEX-MATCH, pivot table, serta tata letak cetak rapi.',
      priceLabel: 'Rp25.000–50.000',
      priceMin: 25000,
      priceMax: 50000,
      priceUnit: '',
      estimatedDelivery: '1–3 hari',
      thumbnailUrl: IMG_DASHBOARD,
      features: [
        'Rumus dinamis dan lookup otomatis',
        'Validasi input dropdown',
        'Format bersih siap laporan',
      ],
      deliverables: ['File .xlsx atau tautan Google Sheets', 'Catatan penggunaan singkat'],
      requirements: ['Contoh data (samarkan jika rahasia)', 'Hasil perhitungan/laporan yang diinginkan'],
      faqs: [],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 12,
    },
    {
      categoryId: reqCat('automation'),
      slug: 'google-forms-integration',
      name: 'Integrasi Google Forms',
      shortDescription: 'Hubungkan formulir langsung ke sheet rekap terstruktur atau ringkasan otomatis.',
      description:
        'Pengaturan alur Google Forms untuk pendaftaran acara, presensi, survei, maupun rekrutmen organisasi — terhubung otomatis ke tabel rekap Google Sheets.',
      priceLabel: 'Rp30.000–75.000',
      priceMin: 30000,
      priceMax: 75000,
      priceUnit: '',
      estimatedDelivery: '1–3 hari',
      thumbnailUrl: IMG_DASHBOARD,
      features: [
        'Logika percabangan pertanyaan di Forms',
        'Struktur sheet respons otomatis bersih',
        'Ringkasan jumlah pendaftar otomatis',
      ],
      deliverables: ['Template Google Form & Sheet terkonfigurasi', 'Panduan pengelolaan'],
      requirements: ['Daftar pertanyaan formulir', 'Kebutuhan rekap atau alur konfirmasi'],
      faqs: [],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 13,
    },
    {
      categoryId: reqCat('automation'),
      slug: 'reporting-dashboard',
      name: 'Dashboard Laporan',
      shortDescription: 'Dashboard KPI interaktif di Excel, Sheets, atau Looker Studio agar mudah dipantau.',
      description:
        'Dashboard visual bersih untuk memantau penjualan, arus kas, pendaftaran acara, atau hasil survei penelitian secara ringkas dalam satu layar.',
      priceLabel: 'Rp50.000–100.000',
      priceMin: 50000,
      priceMax: 100000,
      priceUnit: '',
      estimatedDelivery: '2–5 hari',
      thumbnailUrl: IMG_DASHBOARD,
      features: [
        'Filter interaktif dan ringkasan angka',
        'Grafik batang, garis, dan proporsi rapi',
        'Mudah diperbarui setiap bulan',
      ],
      deliverables: ['File atau tautan dashboard interaktif', 'Panduan pembaruan data singkat'],
      requirements: ['Struktur data masukan/sheet yang ada', 'Daftar metrik yang ingin dipantau'],
      faqs: [],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 14,
    },

    // DIGITALISASI
    {
      categoryId: reqCat('digitalization'),
      slug: 'qr-menu',
      name: 'Menu QR',
      shortDescription: 'Menu digital praktis dengan desain kartu QR meja siap cetak.',
      description:
        'Pengaturan menu QR untuk kafe, warung, stan makanan, dan acara kampus. Pelanggan cukup memindai satu kali untuk membuka menu mobile yang mudah diperbarui harganya.',
      priceLabel: 'Rp25.000',
      priceMin: 25000,
      priceMax: null,
      priceUnit: '',
      estimatedDelivery: '1–2 hari',
      thumbnailUrl: IMG_QR_MENU,
      features: [
        'Tampilan menu nyaman di layar ponsel',
        'Desain kartu QR meja siap cetak (PDF/PNG)',
        'Harga mudah diperbarui kapan saja',
      ],
      deliverables: ['File QR code PNG & SVG', 'Desain kartu meja siap cetak', 'Tautan/PDF menu'],
      requirements: ['Daftar menu dan harga lengkap', 'Logo atau nama usaha', 'Preferensi warna'],
      faqs: [],
      isServerService: false,
      isFeatured: true,
      isAvailable: true,
      sortOrder: 15,
    },
    {
      categoryId: reqCat('digitalization'),
      slug: 'digital-catalog',
      name: 'Katalog Digital',
      shortDescription: 'Etalase produk terorganisir dengan harga, kategori, dan tombol pesan WhatsApp.',
      description:
        'Katalog online atau PDF interaktif yang memuat foto produk, deskripsi, varian, dan harga agar pembeli UMKM mudah memilih dan langsung memesan via WhatsApp.',
      priceLabel: 'Rp50.000–100.000',
      priceMin: 50000,
      priceMax: 100000,
      priceUnit: '',
      estimatedDelivery: '3–5 hari',
      thumbnailUrl: IMG_QR_MENU,
      features: [
        'Pengelompokan kategori produk rapi',
        'Integrasi tautan pesan ke WhatsApp',
        'Tersedia format tautan mobile atau PDF',
      ],
      deliverables: ['Tautan katalog aktif atau PDF interaktif', 'QR code siap sebar'],
      requirements: ['Daftar produk, harga, deskripsi', 'Foto produk', 'Nomor WhatsApp pemesanan'],
      faqs: [],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 16,
    },
    {
      categoryId: reqCat('digitalization'),
      slug: 'business-profile',
      name: 'Profil Bisnis Digital',
      shortDescription: 'Company profile PDF atau microsite rapi siap dikirim ke calon mitra & klien.',
      description:
        'Profil usaha digital yang merangkum layanan, pengalaman, tim, portofolio, dan saluran kontak untuk kebutuhan proposal maupun kemitraan.',
      priceLabel: 'Rp75.000–150.000',
      priceMin: 75000,
      priceMax: 150000,
      priceUnit: '',
      estimatedDelivery: '3–5 hari',
      thumbnailUrl: IMG_WORKSPACE,
      features: [
        'Format PDF editorial atau halaman web rapi',
        'Tipografi dan identitas merek konsisten',
        'Siap dibagikan lewat email dan WhatsApp',
      ],
      deliverables: ['PDF profil teroptimasi', 'File sumber editable atau halaman live'],
      requirements: ['Gambaran usaha, layanan, kontak', 'Logo dan foto yang tersedia'],
      faqs: [],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 17,
    },
    {
      categoryId: reqCat('digitalization'),
      slug: 'umkm-digital-package',
      name: 'Paket Digital UMKM',
      shortDescription: 'Paket hemat lengkap: katalog/menu QR, halaman profil awal, dan banner promosi.',
      description:
        'Bundel digitalisasi terjangkau untuk membantu usaha kecil segera tampil online dengan tampilan seragam, kode QR cetak, dan materi promosi siap pakai.',
      priceLabel: 'Rp150.000–350.000',
      priceMin: 150000,
      priceMax: 350000,
      priceUnit: '',
      estimatedDelivery: '5–10 hari',
      thumbnailUrl: IMG_QR_MENU,
      features: [
        'Profil web pemula atau katalog digital',
        'Kartu QR code siap cetak',
        '1 poster atau banner promosi',
        'Pengaturan tautan pesan WhatsApp',
      ],
      deliverables: ['Halaman/katalog digital aktif', 'Paket cetak QR', 'Grafis promosi PNG'],
      requirements: ['Info usaha dan daftar produk', 'Foto & logo', 'Nomor WhatsApp aktif'],
      faqs: [],
      isServerService: false,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 18,
    },

    // SERVER & DEPLOYMENT
    {
      categoryId: reqCat('server-deployment'),
      slug: 'static-website-deployment',
      name: 'Deployment Website Statis',
      shortDescription: 'Deploy HTML, Vue, React, atau build Vite lengkap dengan routing dan HTTPS.',
      description:
        'Deployment cepat website statis maupun SPA (HTML/CSS/JS, Vue.js, React, Vite) ke VPS Anda (Nginx/Apache) atau hosting statis modern lengkap dengan SSL.',
      priceLabel: 'Rp25.000–50.000',
      priceMin: 25000,
      priceMax: 50000,
      priceUnit: '',
      estimatedDelivery: 'Hari yang sama – 1 hari',
      thumbnailUrl: IMG_SERVER,
      features: [
        'Pengecekan build produksi dan optimasi aset',
        'Pengaturan routing SPA di Nginx/Apache',
        'Verifikasi HTTPS dan header cache dasar',
        'Catatan update deployment via Git',
      ],
      deliverables: ['URL website aktif online', 'Ringkasan konfigurasi', 'Panduan pembaruan'],
      requirements: [
        'URL repositori proyek (GitHub/GitLab) atau arsip build',
        'Target server atau platform hosting',
        'Info domain jika menggunakan domain khusus',
      ],
      faqs: [
        {
          question: 'Apakah saya harus mengirim password server lewat formulir?',
          answer: 'Tidak. Jangan pernah mengirim password atau private SSH key melalui formulir publik. Kami mengatur akses sementara dengan hak akses minimal setelah pesanan disetujui.',
        },
      ],
      isServerService: true,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 19,
    },
    {
      categoryId: reqCat('server-deployment'),
      slug: 'laravel-deployment',
      name: 'Deployment Laravel',
      shortDescription: 'Deploy Laravel ke VPS dengan Nginx, PHP-FPM, migrasi database, dan SSL.',
      description:
        'Deployment Laravel siap produksi pada VPS Linux untuk mahasiswa IT, tugas akhir/skripsi, dan developer. Mencakup PHP-FPM, Composer, .env, storage link, migrasi database, serta Nginx.',
      priceLabel: 'Rp50.000–100.000',
      priceMin: 50000,
      priceMax: 100000,
      priceUnit: '',
      estimatedDelivery: '1–2 hari',
      thumbnailUrl: IMG_SERVER,
      features: [
        'Pengaturan versi PHP & ekstensi yang dibutuhkan',
        'Virtual host Nginx mengarah ke folder /public',
        'Migrasi database & konfigurasi .env',
        'Storage symlink, cache, dan permission folder',
        'Opsi pemasangan SSL/HTTPS dengan Let’s Encrypt',
      ],
      deliverables: ['Aplikasi Laravel aktif online', 'Ringkasan perintah redeploy', 'Verifikasi dasar error log'],
      requirements: [
        'Framework & versi PHP/Laravel',
        'Jenis database (MySQL atau PostgreSQL)',
        'Penyedia server & OS (misal Ubuntu 22.04/24.04)',
        'URL repositori proyek',
      ],
      faqs: [
        {
          question: 'Apakah biaya langganan VPS dan domain sudah termasuk?',
          answer: 'Tidak. Biaya VPS, hosting, dan domain pihak ketiga dibayarkan langsung oleh pelanggan.',
        },
        {
          question: 'Bisakah membantu mengejar deadline sidang/tugas akhir?',
          answer: 'Bisa. Cantumkan target tanggal selesai saat mengisi formulir agar ketersediaan jadwal dapat segera dikonfirmasi.',
        },
      ],
      isServerService: true,
      isFeatured: true,
      isAvailable: true,
      sortOrder: 20,
    },
    {
      categoryId: reqCat('server-deployment'),
      slug: 'nodejs-deployment',
      name: 'Deployment Node.js',
      shortDescription: 'Deploy API Express, NestJS, atau Next.js dengan PM2 dan reverse proxy Nginx.',
      description:
        'Deployment backend API dan aplikasi full-stack Node.js menggunakan PM2 atau systemd, reverse proxy Nginx, konfigurasi environment variable, serta HTTPS.',
      priceLabel: 'Rp50.000–100.000',
      priceMin: 50000,
      priceMax: 100000,
      priceUnit: '',
      estimatedDelivery: '1–2 hari',
      thumbnailUrl: IMG_SERVER,
      features: [
        'Pengaturan runtime Node.js & dependensi',
        'Auto-restart proses dengan PM2/systemd',
        'Reverse proxy Nginx & dukungan WebSocket',
        'Pengaturan environment variable aman',
      ],
      deliverables: ['Aplikasi Node.js aktif di balik reverse proxy', 'Panduan kelola PM2/layanan'],
      requirements: ['Versi Node & perintah start', 'Dependensi database', 'URL repositori', 'Provider server & OS'],
      faqs: [],
      isServerService: true,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 21,
    },
    {
      categoryId: reqCat('server-deployment'),
      slug: 'basic-vps-setup',
      name: 'Setup VPS Dasar',
      shortDescription: 'Konfigurasi awal server Linux dengan user aman, SSH, firewall UFW, dan Nginx/Apache.',
      description:
        'Menyiapkan VPS Linux baru agar aman dipakai menghosting aplikasi. Mencakup user sudo non-root, dasar hardening SSH, firewall UFW, dan instalasi Nginx atau Apache.',
      priceLabel: 'Rp50.000–100.000',
      priceMin: 50000,
      priceMax: 100000,
      priceUnit: '',
      estimatedDelivery: '1–2 hari',
      thumbnailUrl: IMG_SERVER,
      features: [
        'Pembaruan sistem & pengaturan zona waktu',
        'User non-root & hardening dasar SSH',
        'Aturan firewall UFW (SSH, HTTP, HTTPS)',
        'Instalasi awal Nginx atau Apache',
      ],
      deliverables: ['Lingkungan VPS Linux terkonfigurasi', 'Ringkasan layanan & port aktif'],
      requirements: ['Penyedia VPS', 'Sistem operasi', 'Rencana stack aplikasi'],
      faqs: [],
      isServerService: true,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 22,
    },
    {
      categoryId: reqCat('server-deployment'),
      slug: 'database-configuration',
      name: 'Konfigurasi Database',
      shortDescription: 'Instalasi, pengamanan, dan koneksi MySQL atau PostgreSQL beserta migrasi awal.',
      description:
        'Instalasi dan pengaturan bersih MySQL atau PostgreSQL di VPS Anda. Termasuk pembuatan user database dengan hak akses minimal, uji koneksi, dan impor migrasi.',
      priceLabel: 'Rp25.000–50.000',
      priceMin: 25000,
      priceMax: 50000,
      priceUnit: '',
      estimatedDelivery: 'Hari yang sama – 1 hari',
      thumbnailUrl: IMG_SERVER,
      features: [
        'Instalasi MySQL atau PostgreSQL',
        'Pembuatan user & database khusus aplikasi',
        'Impor migrasi & uji koneksi',
        'Pengaturan default binding lokal yang aman',
      ],
      deliverables: ['Instance database terverifikasi', 'Checklist koneksi aplikasi'],
      requirements: ['Jenis database (MySQL/PostgreSQL)', 'Framework aplikasi', 'File dump SQL atau migrasi'],
      faqs: [],
      isServerService: true,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 23,
    },
    {
      categoryId: reqCat('server-deployment'),
      slug: 'domain-ssl-configuration',
      name: 'Konfigurasi Domain & SSL',
      shortDescription: 'Arahkan DNS secara tepat dan pasang sertifikat HTTPS gratis auto-renew.',
      description:
        'Menghubungkan domain Anda ke server atau platform hosting melalui record A/CNAME yang rapi, memasang SSL Let’s Encrypt via Certbot, dan mengaktifkan redirect HTTPS.',
      priceLabel: 'Rp25.000–50.000',
      priceMin: 25000,
      priceMax: 50000,
      priceUnit: '',
      estimatedDelivery: 'Hari yang sama – 1 hari',
      thumbnailUrl: IMG_SERVER,
      features: [
        'Pengaturan DNS record A, AAAA, dan CNAME',
        'Instalasi sertifikat SSL (Certbot)',
        'Uji perpanjangan otomatis & redirect HTTP→HTTPS',
      ],
      deliverables: ['Domain aktif aman melalui HTTPS', 'Catatan ringkasan DNS'],
      requirements: ['Nama domain & ketersediaan akses registrar', 'IP server atau target host'],
      faqs: [],
      isServerService: true,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 24,
    },
    {
      categoryId: reqCat('server-deployment'),
      slug: 'docker-setup',
      name: 'Setup Docker',
      shortDescription: 'Kontainerisasi aplikasi dengan Dockerfile, Docker Compose, dan konfigurasi .env.',
      description:
        'Menyusun environment pengembangan maupun produksi yang konsisten menggunakan Docker dan Docker Compose, lengkap dengan database, persistent volume, dan template environment.',
      priceLabel: 'Rp50.000–100.000',
      priceMin: 50000,
      priceMax: 100000,
      priceUnit: '',
      estimatedDelivery: '1–3 hari',
      thumbnailUrl: IMG_SERVER,
      features: [
        'Optimasi multi-stage Dockerfile',
        'Docker Compose dengan database & volume persisten',
        'Template .env.example & dokumentasi alur Git',
      ],
      deliverables: ['Dockerfile & docker-compose.yml', 'Panduan menjalankan & rebuild'],
      requirements: ['Framework & bahasa aplikasi', 'Layanan pendamping yang diperlukan', 'URL repositori'],
      faqs: [],
      isServerService: true,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 25,
    },
    {
      categoryId: reqCat('server-deployment'),
      slug: 'server-maintenance',
      name: 'Pemeliharaan Server',
      shortDescription: 'Troubleshooting aplikasi, investigasi error deploy, backup dasar, dan cek kondisi.',
      description:
        'Layanan pemeliharaan server satu kali atau ruang lingkup terukur untuk mendiagnosis error 502/500, pemeriksaan log, pembuatan skrip backup dasar, dan cek penggunaan disk/RAM.',
      priceLabel: 'Rp50.000–150.000',
      priceMin: 50000,
      priceMax: 150000,
      priceUnit: '',
      estimatedDelivery: '1–2 hari',
      thumbnailUrl: IMG_SERVER,
      features: [
        'Investigasi error deployment & log aplikasi',
        'Pengecekan dasar kapasitas & layanan',
        'Pengaturan cron backup sederhana',
        'Laporan ringkas hasil perbaikan',
      ],
      deliverables: ['Laporan penyelesaian kendala', 'Saran tindak lanjut teknis'],
      requirements: ['Ringkasan kendala atau pesan error', 'Penyedia server & OS', 'Framework & perubahan terakhir'],
      faqs: [
        {
          question: 'Apakah pemeliharaan termasuk jaminan uptime?',
          answer: 'Tidak. Uptime bergantung pada infrastruktur pihak ketiga dan memerlukan perjanjian layanan terpisah jika dibutuhkan.',
        },
      ],
      isServerService: true,
      isFeatured: false,
      isAvailable: true,
      sortOrder: 26,
    },
  ];

  for (const svc of serviceData) {
    await db
      .insert(services)
      .values(svc)
      .onConflictDoUpdate({
        target: services.slug,
        set: {
          categoryId: svc.categoryId,
          name: svc.name,
          shortDescription: svc.shortDescription,
          description: svc.description,
          priceLabel: svc.priceLabel,
          priceMin: svc.priceMin,
          priceMax: svc.priceMax,
          priceUnit: svc.priceUnit,
          estimatedDelivery: svc.estimatedDelivery,
          thumbnailUrl: svc.thumbnailUrl,
          features: svc.features,
          deliverables: svc.deliverables,
          requirements: svc.requirements,
          faqs: svc.faqs,
          isServerService: svc.isServerService,
          isFeatured: svc.isFeatured,
          isAvailable: svc.isAvailable,
          sortOrder: svc.sortOrder,
          updatedAt: new Date(),
        },
      });
  }

  const portfolioData = [
    {
      categoryId: reqCat('digitalization'),
      slug: 'kopi-sudut-qr-menu',
      title: 'Menu QR Digital Kopi Sudut',
      description:
        'Menu QR berorientasi mobile dan kartu meja siap cetak yang menggantikan menu kertas, memudahkan pemilik kafe memperbarui harga minuman musiman dalam hitungan menit.',
      thumbnailUrl: IMG_QR_MENU,
      technologies: ['HTML', 'Tailwind CSS', 'QR SVG'],
      projectDate: '2026-09',
      projectUrl: '',
      isFeatured: true,
      isPublished: true,
      sortOrder: 1,
    },
    {
      categoryId: reqCat('server-deployment'),
      slug: 'laravel-thesis-vps-deployment',
      title: 'Deployment Skripsi Laravel + PostgreSQL',
      description:
        'Deployment sistem inventaris tugas akhir mahasiswa Informatika berbasis Laravel 12 di Ubuntu 24.04 lengkap dengan Nginx, PHP-FPM, migrasi PostgreSQL, firewall UFW, dan SSL otomatis.',
      thumbnailUrl: IMG_SERVER,
      technologies: ['Ubuntu 24.04', 'Nginx', 'Laravel', 'PostgreSQL', 'Certbot'],
      projectDate: '2026-10',
      projectUrl: '',
      isFeatured: true,
      isPublished: true,
      sortOrder: 2,
    },
    {
      categoryId: reqCat('automation'),
      slug: 'himpunan-finance-dashboard',
      title: 'Dashboard Keuangan & Acara Organisasi',
      description:
        'Integrasi Google Forms pendaftaran acara ke dashboard spreadsheet otomatis yang memantau kuota peserta, arus masuk, dan sisa anggaran di empat kegiatan kampus.',
      thumbnailUrl: IMG_DASHBOARD,
      technologies: ['Google Sheets', 'Google Forms', 'Grafik'],
      projectDate: '2026-08',
      projectUrl: '',
      isFeatured: true,
      isPublished: true,
      sortOrder: 3,
    },
    {
      categoryId: reqCat('design'),
      slug: 'research-seminar-slide-deck',
      title: 'Desain Slide Seminar Nasional',
      description:
        'Perancangan ulang 28 slide presentasi riset teknis dengan tipografi bersih, grafik ringkas, dan palet biru-slate seragam untuk kebutuhan sidang dan konferensi.',
      thumbnailUrl: IMG_PRESENTATION,
      technologies: ['PowerPoint', 'Canva', 'Visualisasi Data'],
      projectDate: '2026-07',
      projectUrl: '',
      isFeatured: true,
      isPublished: true,
      sortOrder: 4,
    },
    {
      categoryId: reqCat('documents'),
      slug: 'thesis-formatting-and-cv-kit',
      title: 'Perapian Skripsi & Paket CV ATS',
      description:
        'Perapian 140 halaman skripsi lengkap dengan daftar isi otomatis, penomoran Romawi/Arab, serta paket CV ramah ATS berbahasa Indonesia dan Inggris.',
      thumbnailUrl: IMG_DOCS,
      technologies: ['Microsoft Word', 'PDF/A', 'Format ATS'],
      projectDate: '2026-06',
      projectUrl: '',
      isFeatured: false,
      isPublished: true,
      sortOrder: 5,
    },
    {
      categoryId: reqCat('web-development'),
      slug: 'studio-profile-landing-page',
      title: 'Landing Page Profil Studio Lokal',
      description:
        'Halaman profil usaha satu halaman yang cepat dibuka di ponsel, menampilkan daftar harga transparan, FAQ, dan tombol permintaan langsung ke WhatsApp.',
      thumbnailUrl: IMG_WORKSPACE,
      technologies: ['React', 'TypeScript', 'Tailwind CSS'],
      projectDate: '2026-11',
      projectUrl: '',
      isFeatured: false,
      isPublished: true,
      sortOrder: 6,
    },
  ];

  for (const project of portfolioData) {
    await db
      .insert(portfolioProjects)
      .values(project)
      .onConflictDoUpdate({
        target: portfolioProjects.slug,
        set: {
          categoryId: project.categoryId,
          title: project.title,
          description: project.description,
          thumbnailUrl: project.thumbnailUrl,
          technologies: project.technologies,
          projectDate: project.projectDate,
          projectUrl: project.projectUrl,
          isFeatured: project.isFeatured,
          isPublished: project.isPublished,
          sortOrder: project.sortOrder,
          updatedAt: new Date(),
        },
      });
  }

  // Refresh seeded FAQs cleanly if table holds initial defaults
  const faqData = [
    {
      question: 'Bagaimana cara memesan layanan di VampTech?',
      answer:
        'Pilih layanan yang Anda butuhkan, kirim permintaan melalui formulir Kontak lengkap dengan kebutuhan dan deadline, lalu kami akan menindaklanjuti via WhatsApp untuk mengonfirmasi ruang lingkup, harga, dan jadwal.',
      category: 'Umum',
      sortOrder: 1,
      isPublished: true,
    },
    {
      question: 'Apakah harga yang tercantum sudah pasti atau bisa berubah?',
      answer:
        'Harga yang tampil merupakan panduan awal untuk ruang lingkup standar. Biaya akhir menyesuaikan panjang dokumen, tingkat kerumitan desain, jumlah revisi, atau spesifikasi server — selalu disepakati sebelum pengerjaan dimulai.',
      category: 'Harga',
      sortOrder: 2,
      isPublished: true,
    },
    {
      question: 'Bagaimana sistem pembayarannya?',
      answer:
        'Saat ini kami belum menggunakan pembayaran otomatis online. Setelah kebutuhan ditinjau di WhatsApp, kesepakatan biaya dan metode pembayaran (transfer bank atau e-wallet) dikonfirmasi langsung.',
      category: 'Harga',
      sortOrder: 3,
      isPublished: true,
    },
    {
      question: 'Bagaimana cara aman berbagi akses VPS untuk layanan Server & Deployment?',
      answer:
        'Jangan pernah mengirim password atau private SSH key di formulir publik. Setelah pesanan disetujui, kami akan memandu pembuatan akses sementara dengan hak akses minimal yang dapat langsung Anda cabut setelah deployment selesai.',
      category: 'Server & Deployment',
      sortOrder: 4,
      isPublished: true,
    },
    {
      question: 'Apakah biaya langganan VPS dan domain sudah termasuk?',
      answer:
        'Tidak. Biaya sewa VPS, hosting, maupun domain pihak ketiga dibayarkan langsung oleh pelanggan. Harga kami mencakup jasa setup, konfigurasi, deployment, dan troubleshooting.',
      category: 'Server & Deployment',
      sortOrder: 5,
      isPublished: true,
    },
    {
      question: 'Apakah tersedia revisi setelah hasil dikirim?',
      answer:
        'Ya. Sebagian besar layanan mencakup 1–2 kali revisi minor sesuai brief awal. Perubahan ruang lingkup besar dapat didiskusikan terpisah.',
      category: 'Umum',
      sortOrder: 6,
      isPublished: true,
    },
  ];

  const existingFaqs = await db.select().from(faqs);
  const looksEnglish = existingFaqs.some((f) => f.question.startsWith('How do I'));
  if (existingFaqs.length === 0 || looksEnglish) {
    await db.delete(faqs);
    await db.insert(faqs).values(faqData);
  }

  const defaultSettings = [
    {
      key: 'hero_headline',
      value: 'Solusi Digital untuk Kebutuhan Anda.',
      group: 'hero',
      label: 'Judul Utama Hero',
    },
    {
      key: 'hero_subheadline',
      value:
        'VampTech membantu mahasiswa, organisasi kampus, developer, dan UMKM menyelesaikan kebutuhan dokumen, desain kreatif, website, otomasi, digitalisasi, hingga server deployment secara rapi dan terjangkau.',
      group: 'hero',
      label: 'Deskripsi Pendukung Hero',
    },
    {
      key: 'hero_primary_cta',
      value: 'Lihat Layanan',
      group: 'hero',
      label: 'Tombol Utama Hero',
    },
    {
      key: 'hero_secondary_cta',
      value: 'Hubungi Kami',
      group: 'hero',
      label: 'Tombol Sekunder Hero',
    },
    {
      key: 'company_tagline',
      value: 'Solusi digital praktis dengan komunikasi jelas dan harga transparan.',
      group: 'general',
      label: 'Deskripsi Singkat Perusahaan',
    },
    {
      key: 'whatsapp_number',
      value: '62895384223639',
      group: 'contact',
      label: 'Nomor WhatsApp (Format Internasional)',
    },
    {
      key: 'contact_email',
      value: 'ezzdarkrap@gmail.com',
      group: 'contact',
      label: 'Email Kontak',
    },
    {
      key: 'contact_location',
      value: 'Indonesia · Layanan Online Jarak Jauh',
      group: 'contact',
      label: 'Lokasi Layanan',
    },
    {
      key: 'social_instagram',
      value: 'https://instagram.com/vamptech.id',
      group: 'social',
      label: 'Tautan Instagram',
    },
    {
      key: 'social_github',
      value: 'https://github.com/fathurrizqiz',
      group: 'social',
      label: 'Tautan GitHub',
    },
    {
      key: 'social_linkedin',
      value: 'https://linkedin.com/fathur-rizqi-putra-pratama-8ba4a7255',
      group: 'social',
      label: 'Tautan LinkedIn',
    },
    {
      key: 'about_intro',
      value:
        'VampTech adalah layanan digital perorangan yang dibangun untuk menghadirkan pengerjaan teknologi yang lugas, rapi, dan dapat diandalkan tanpa biaya agensi berlebih. Setiap proyek ditangani langsung dari konsultasi awal hingga serah terima.',
      group: 'about',
      label: 'Latar Belakang',
    },
    {
      key: 'about_vision',
      value:
        'Menjadi mitra digital tepercaya bagi mahasiswa, developer, dan pelaku usaha lokal yang mengutamakan kejelasan, kecepatan, dan eksekusi praktis.',
      group: 'about',
      label: 'Visi Usaha',
    },
    {
      key: 'about_mission',
      value:
        'Menghasilkan dokumen akademik rapi, desain tepat guna, website responsif, otomasi praktis, dan deployment server yang aman dengan harga bersahabat.',
      group: 'about',
      label: 'Misi Usaha',
    },
  ];

  for (const setting of defaultSettings) {
    await db
      .insert(siteSettings)
      .values(setting)
      .onConflictDoNothing({ target: siteSettings.key });
  }

  // Seed 2 demo orders only if orders table is empty
  const existingOrders = await db.select({ count: sql<number>`count(*)::int` }).from(orders);
  if ((existingOrders[0]?.count ?? 0) === 0) {
    const laravelSvc = await db
      .select()
      .from(services)
      .where(eq(services.slug, 'laravel-deployment'))
      .limit(1);
    const qrSvc = await db
      .select()
      .from(services)
      .where(eq(services.slug, 'qr-menu'))
      .limit(1);

    const [inq1] = await db
      .insert(inquiries)
      .values({
        customerName: 'Rafi Pratama',
        email: 'rafi.pratama@example.edu',
        whatsapp: '081298765432',
        serviceCategoryId: reqCat('server-deployment'),
        serviceId: laravelSvc[0]?.id ?? null,
        description:
          'Butuh bantuan deploy proyek akhir Laravel ke VPS Ubuntu sebelum jadwal sidang minggu depan.',
        budgetRange: 'Rp50.000 – Rp150.000',
        preferredDeadline: '2026-12-30',
        serverDetails: {
          applicationFramework: 'Laravel 12',
          programmingLanguage: 'PHP 8.3',
          serverProvider: 'DigitalOcean',
          operatingSystem: 'Ubuntu 24.04 LTS',
          domainAvailability: 'Sudah punya domain',
          databaseType: 'PostgreSQL',
          deploymentRequirements: 'Virtual host Nginx, migrasi, storage link, dan SSL Let’s Encrypt.',
          repositoryUrl: 'https://github.com/example/campus-inventory',
        },
        status: 'In Progress',
      })
      .returning();

    const [ord1] = await db
      .insert(orders)
      .values({
        orderCode: 'VT-2026-0001',
        inquiryId: inq1.id,
        customerName: inq1.customerName,
        email: inq1.email,
        whatsapp: inq1.whatsapp,
        serviceCategoryId: inq1.serviceCategoryId,
        serviceId: inq1.serviceId,
        serviceTitle: laravelSvc[0]?.name ?? 'Deployment Laravel',
        description: inq1.description,
        budgetRange: inq1.budgetRange,
        preferredDeadline: inq1.preferredDeadline,
        serverDetails: inq1.serverDetails,
        status: 'In Progress',
        quotedPrice: 75000,
        internalNotes: 'DNS A record sudah diarahkan. Lanjut konfigurasi PHP-FPM dan Certbot.',
      })
      .returning();

    await db.insert(orderStatusHistories).values([
      {
        orderId: ord1.id,
        fromStatus: '',
        toStatus: 'New Inquiry',
        note: 'Permintaan awal masuk melalui website.',
        changedBy: 'system',
      },
      {
        orderId: ord1.id,
        fromStatus: 'New Inquiry',
        toStatus: 'In Progress',
        note: 'Ruang lingkup disetujui dan akses SSH sementara sudah dikonfigurasi.',
        changedBy: 'admin',
      },
    ]);

    const [inq2] = await db
      .insert(inquiries)
      .values({
        customerName: 'Nadia Kusuma',
        email: 'nadia.kopi@example.com',
        whatsapp: '085612349876',
        serviceCategoryId: reqCat('digitalization'),
        serviceId: qrSvc[0]?.id ?? null,
        description: 'Ingin membuat kartu menu QR rapi untuk 6 meja kafe dengan 18 item minuman.',
        budgetRange: 'Di bawah Rp50.000',
        preferredDeadline: '2026-12-28',
        serverDetails: null,
        status: 'New Inquiry',
      })
      .returning();

    const [ord2] = await db
      .insert(orders)
      .values({
        orderCode: 'VT-2026-0002',
        inquiryId: inq2.id,
        customerName: inq2.customerName,
        email: inq2.email,
        whatsapp: inq2.whatsapp,
        serviceCategoryId: inq2.serviceCategoryId,
        serviceId: inq2.serviceId,
        serviceTitle: qrSvc[0]?.name ?? 'Menu QR',
        description: inq2.description,
        budgetRange: inq2.budgetRange,
        preferredDeadline: inq2.preferredDeadline,
        serverDetails: null,
        status: 'New Inquiry',
        quotedPrice: 25000,
        internalNotes: '',
      })
      .returning();

    await db.insert(orderStatusHistories).values({
      orderId: ord2.id,
      fromStatus: '',
      toStatus: 'New Inquiry',
      note: 'Permintaan awal masuk melalui website.',
      changedBy: 'system',
    });
  }
}

const isDirectRun =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  runSeed()
    .then(() => {
      console.log('Data awal VampTech berhasil diisi ke PostgreSQL.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Gagal mengisi data awal:', err);
      process.exit(1);
    });
}
