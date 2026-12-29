import { z } from 'zod';
import { ORDER_STATUSES, type OrderStatus, type ServerOrderDetails } from './types.ts';

export const ACTIVE_ORDER_STATUSES: readonly OrderStatus[] = [
  'Approved',
  'In Progress',
  'Revision',
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  'New Inquiry': 'Permintaan Baru',
  Reviewing: 'Sedang Ditinjau',
  'Waiting for Customer': 'Menunggu Pelanggan',
  Approved: 'Disetujui',
  'In Progress': 'Sedang Dikerjakan',
  Revision: 'Revisi',
  Completed: 'Selesai',
  Cancelled: 'Dibatalkan',
};

export function getOrderStatusLabel(status: string): string {
  return ORDER_STATUS_LABELS[status as OrderStatus] ?? status;
}

export const BUDGET_RANGES = [
  'Di bawah Rp50.000',
  'Rp50.000 – Rp150.000',
  'Rp150.000 – Rp350.000',
  'Rp350.000 – Rp500.000',
  'Di atas Rp500.000',
  'Disesuaikan / Diskusi',
] as const;

export const serverDetailsSchema = z.object({
  applicationFramework: z.string().trim().min(1, 'Mohon isi framework aplikasi.').max(120),
  programmingLanguage: z.string().trim().min(1, 'Mohon isi bahasa pemrograman.').max(120),
  serverProvider: z
    .string()
    .trim()
    .min(1, 'Mohon isi penyedia server (misal DigitalOcean, AWS, Contabo).')
    .max(120),
  operatingSystem: z
    .string()
    .trim()
    .min(1, 'Mohon isi sistem operasi (misal Ubuntu 24.04).')
    .max(120),
  domainAvailability: z.string().trim().min(1, 'Mohon pilih ketersediaan domain.').max(120),
  databaseType: z.string().trim().min(1, 'Mohon pilih jenis database (atau Tidak Ada).').max(120),
  deploymentRequirements: z
    .string()
    .trim()
    .min(5, 'Mohon jelaskan kebutuhan deployment secara singkat.')
    .max(2000),
  repositoryUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .refine(
      (value) => !value || isSafeHttpUrl(value),
      'URL repositori harus diawali dengan http:// atau https://.',
    ),
});

export const inquirySubmissionSchema = z.object({
  customerName: z.string().trim().min(2, 'Mohon isi nama lengkap Anda.').max(120),
  email: z.string().trim().email('Mohon masukkan alamat email yang valid.').max(180),
  whatsapp: z
    .string()
    .trim()
    .min(8, 'Mohon masukkan nomor WhatsApp yang valid.')
    .max(24)
    .refine(
      (val) => /^[+\d\s()-]{8,24}$/.test(val),
      'Nomor WhatsApp hanya boleh berisi angka, spasi, +, -, atau tanda kurung.',
    ),
  serviceCategoryId: z.number().int().positive('Mohon pilih kategori layanan.'),
  serviceId: z.number().int().positive().nullable().optional(),
  description: z
    .string()
    .trim()
    .min(10, 'Mohon jelaskan kebutuhan proyek minimal 10 karakter.')
    .max(3000),
  budgetRange: z.string().trim().max(120).optional().default('Disesuaikan / Diskusi'),
  preferredDeadline: z
    .string()
    .trim()
    .min(1, 'Mohon pilih target deadline.')
    .max(60),
  isServerCategory: z.boolean().optional().default(false),
  serverDetails: serverDetailsSchema.nullable().optional(),
});

export type InquirySubmissionInput = z.infer<typeof inquirySubmissionSchema>;

export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeImageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  return isSafeHttpUrl(trimmed);
}

export function normalizeUploadedImageUrl(rawUrl: string): string {
  return rawUrl.startsWith('/uploads/') ? `/api${rawUrl}` : rawUrl;
}

export function detectSensitiveCredentialText(text: string): boolean {
  const patterns = [
    /-----BEGIN [A-Z\s]*PRIVATE KEY-----/i,
    /\b(ssh-rsa|ssh-ed25519)\s+[A-Za-z0-9+/=]{32,}/i,
    /\b(root\s+password|vps\s+password|db\s+password|password\s+vps|password\s+root)\s*[:=]\s*\S+/i,
  ];
  return patterns.some((pattern) => pattern.test(text));
}

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsappUrl(phone: string, message: string): string {
  const normalized = normalizeWhatsappNumber(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function formatIdr(amount: number): string {
  return `Rp${new Intl.NumberFormat('id-ID').format(Math.round(amount))}`;
}

export function formatPriceRange(
  priceMin: number,
  priceMax: number | null,
  priceUnit?: string | null,
): string {
  const suffix = priceUnit ? `/${priceUnit.replace(/^\//, '')}` : '';
  if (priceMax && priceMax > priceMin) {
    return `${formatIdr(priceMin)}–${new Intl.NumberFormat('id-ID').format(priceMax)}${suffix}`;
  }
  return `${formatIdr(priceMin)}${suffix}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function generateOrderCode(sequence: number, year = new Date().getFullYear()): string {
  return `VT-${year}-${String(sequence).padStart(4, '0')}`;
}

export function isValidOrderStatus(status: string): status is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(status);
}

export function validateInquiryPayload(payload: InquirySubmissionInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const parsed = inquirySubmissionSchema.safeParse(payload);

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.') || 'form';
      if (!errors[key]) {
        errors[key] = issue.message;
      }
    }
  }

  if (payload.isServerCategory && !payload.serverDetails) {
    errors['serverDetails'] = 'Mohon lengkapi detail kebutuhan server dan deployment.';
  } else if (payload.isServerCategory && payload.serverDetails) {
    const serverCheck = serverDetailsSchema.safeParse(payload.serverDetails);
    if (!serverCheck.success) {
      for (const issue of serverCheck.error.issues) {
        const key = `serverDetails.${issue.path.join('.')}`;
        if (!errors[key]) {
          errors[key] = issue.message;
        }
      }
    }
  }

  const combinedText = [
    payload.description,
    payload.serverDetails?.deploymentRequirements ?? '',
  ].join('\n');

  if (detectSensitiveCredentialText(combinedText)) {
    errors['description'] =
      'Demi keamanan Anda, jangan cantumkan password atau private SSH key di formulir ini. Akses diberikan secara aman setelah pesanan dikonfirmasi.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatServerSummary(details: ServerOrderDetails): string {
  return [
    `Framework: ${details.applicationFramework}`,
    `Bahasa: ${details.programmingLanguage}`,
    `Provider: ${details.serverProvider}`,
    `OS: ${details.operatingSystem}`,
    `Domain: ${details.domainAvailability}`,
    `Database: ${details.databaseType}`,
    details.repositoryUrl ? `Repositori: ${details.repositoryUrl}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
