import 'dotenv/config';

import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, asc, desc, eq, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import {
  faqs,
  inquiries,
  orders,
  orderStatusHistories,
  portfolioProjects,
  serviceCategories,
  services,
  siteSettings,
} from './src/db/schema.ts';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  ACTIVE_ORDER_STATUSES,
  buildWhatsappUrl,
  formatPriceRange,
  formatServerSummary,
  generateOrderCode,
  getOrderStatusLabel,
  isSafeHttpUrl,
  isSafeImageUrl,
  isValidOrderStatus,
  slugify,
  validateInquiryPayload,
} from './src/lib/validation.ts';
import { ORDER_STATUSES } from './src/lib/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '5mb' }));

// Security headers (no X-Frame-Options so AI Studio preview iframe works cleanly)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple sliding-window rate limiter for public form submissions & order lookups
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({
        error: 'Terlalu banyak permintaan. Mohon tunggu sebentar lalu coba lagi.',
      });
      return;
    }
    bucket.count += 1;
    next();
  };
}

// Serve uploaded portfolio/service thumbnails safely with path confinement.
// Exposed on both /uploads and /api/uploads so reverse proxies that only forward /api/ still work.
const serveUploadedFile = (req: Request, res: Response) => {
  const safeName = path.basename(req.params.filename || '');
  if (!safeName || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    res.status(400).json({ error: 'Nama berkas tidak valid.' });
    return;
  }
  const resolved = path.resolve(uploadsDir, safeName);
  if (!resolved.startsWith(uploadsDir + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Berkas tidak ditemukan.' });
    return;
  }
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(safeName, { root: uploadsDir, dotfiles: 'ignore' }, (err) => {
    if (err && !res.headersSent) {
      res.status(404).json({ error: 'Berkas tidak ditemukan.' });
    }
  });
};
app.get('/uploads/:filename', serveUploadedFile);
app.get('/api/uploads/:filename', serveUploadedFile);
app.use(
  '/src/assets/images',
  express.static(path.resolve(process.cwd(), 'src/assets/images')),
);

// Helper: load site settings as a key-value map
async function getSettingsMap(): Promise<Record<string, string>> {
  const rows = await db.select().from(siteSettings);
  const map: Record<string, string> = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}

// Helper: load active categories
async function getPublicCategories() {
  return db
    .select()
    .from(serviceCategories)
    .where(eq(serviceCategories.isActive, true))
    .orderBy(asc(serviceCategories.sortOrder), asc(serviceCategories.id));
}

// Helper: load public services with category info
async function getPublicServices() {
  const rows = await db
    .select({
      id: services.id,
      categoryId: services.categoryId,
      categoryName: serviceCategories.name,
      categorySlug: serviceCategories.slug,
      slug: services.slug,
      name: services.name,
      shortDescription: services.shortDescription,
      description: services.description,
      priceLabel: services.priceLabel,
      priceMin: services.priceMin,
      priceMax: services.priceMax,
      priceUnit: services.priceUnit,
      estimatedDelivery: services.estimatedDelivery,
      thumbnailUrl: services.thumbnailUrl,
      features: services.features,
      deliverables: services.deliverables,
      requirements: services.requirements,
      faqs: services.faqs,
      isServerService: services.isServerService,
      isFeatured: services.isFeatured,
      isAvailable: services.isAvailable,
      sortOrder: services.sortOrder,
    })
    .from(services)
    .innerJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
    .where(and(isNull(services.deletedAt), eq(serviceCategories.isActive, true)))
    .orderBy(asc(services.sortOrder), asc(services.id));
  return rows;
}

// Helper: load published portfolio items
async function getPublicPortfolio() {
  return db
    .select({
      id: portfolioProjects.id,
      categoryId: portfolioProjects.categoryId,
      categoryName: serviceCategories.name,
      categorySlug: serviceCategories.slug,
      slug: portfolioProjects.slug,
      title: portfolioProjects.title,
      description: portfolioProjects.description,
      thumbnailUrl: portfolioProjects.thumbnailUrl,
      technologies: portfolioProjects.technologies,
      projectDate: portfolioProjects.projectDate,
      projectUrl: portfolioProjects.projectUrl,
      isFeatured: portfolioProjects.isFeatured,
      isPublished: portfolioProjects.isPublished,
      sortOrder: portfolioProjects.sortOrder,
    })
    .from(portfolioProjects)
    .innerJoin(serviceCategories, eq(portfolioProjects.categoryId, serviceCategories.id))
    .where(and(isNull(portfolioProjects.deletedAt), eq(portfolioProjects.isPublished, true)))
    .orderBy(asc(portfolioProjects.sortOrder), desc(portfolioProjects.id));
}

// =====================
// PUBLIC API ROUTES
// =====================

app.get('/api/public/bootstrap', async (_req, res) => {
  try {
    const [categories, serviceList, portfolio, faqList, settings] = await Promise.all([
      getPublicCategories(),
      getPublicServices(),
      getPublicPortfolio(),
      db
        .select()
        .from(faqs)
        .where(eq(faqs.isPublished, true))
        .orderBy(asc(faqs.sortOrder), asc(faqs.id)),
      getSettingsMap(),
    ]);

    res.json({
      categories,
      services: serviceList,
      portfolio,
      faqs: faqList,
      settings,
    });
  } catch (error) {
    console.error('Bootstrap query failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat konten situs. Silakan coba lagi.' });
  }
});

app.get('/api/public/services', async (req, res) => {
  try {
    const categorySlug = typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    const q = typeof req.query['q'] === 'string' ? req.query['q'].trim().toLowerCase() : '';
    let rows = await getPublicServices();
    if (categorySlug && categorySlug !== 'all') {
      rows = rows.filter((item) => item.categorySlug === categorySlug);
    }
    if (q) {
      rows = rows.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.shortDescription.toLowerCase().includes(q) ||
          item.categoryName.toLowerCase().includes(q),
      );
    }
    res.json({ services: rows });
  } catch (error) {
    console.error('Services query failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat daftar layanan.' });
  }
});

app.get('/api/public/services/:slug', async (req, res) => {
  try {
    const rows = await getPublicServices();
    const found = rows.find((item) => item.slug === req.params.slug);
    if (!found) {
      res.status(404).json({ error: 'Layanan tidak ditemukan.' });
      return;
    }
    res.json({ service: found });
  } catch (error) {
    console.error('Service detail query failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat detail layanan.' });
  }
});

app.get('/api/public/portfolio', async (req, res) => {
  try {
    const categorySlug = typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    let rows = await getPublicPortfolio();
    if (categorySlug && categorySlug !== 'all') {
      rows = rows.filter((item) => item.categorySlug === categorySlug);
    }
    res.json({ portfolio: rows });
  } catch (error) {
    console.error('Portfolio query failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat daftar portofolio.' });
  }
});

app.post('/api/inquiries', rateLimit(15, 60_000), async (req, res) => {
  try {
    const raw = req.body ?? {};
    const categoryId = Number(raw.serviceCategoryId);
    const serviceId = raw.serviceId ? Number(raw.serviceId) : null;

    const categoryRows = Number.isInteger(categoryId) && categoryId > 0
      ? await db
          .select()
          .from(serviceCategories)
          .where(and(eq(serviceCategories.id, categoryId), eq(serviceCategories.isActive, true)))
          .limit(1)
      : [];
    const category = categoryRows[0];
    const isServerCategory = category?.slug === 'server-deployment';

    const payload = {
      customerName: typeof raw.customerName === 'string' ? raw.customerName : '',
      email: typeof raw.email === 'string' ? raw.email : '',
      whatsapp: typeof raw.whatsapp === 'string' ? raw.whatsapp : '',
      serviceCategoryId: Number.isInteger(categoryId) ? categoryId : 0,
      serviceId: serviceId && Number.isInteger(serviceId) ? serviceId : null,
      description: typeof raw.description === 'string' ? raw.description : '',
      budgetRange: typeof raw.budgetRange === 'string' ? raw.budgetRange : 'Akan didiskusikan',
      preferredDeadline: typeof raw.preferredDeadline === 'string' ? raw.preferredDeadline : '',
      isServerCategory,
      serverDetails: isServerCategory && raw.serverDetails ? raw.serverDetails : null,
    };

    const validation = validateInquiryPayload(payload);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Mohon periksa kembali kolom yang ditandai sebelum mengirim.',
        fieldErrors: validation.errors,
      });
      return;
    }

    if (!category) {
      res.status(400).json({
        error: 'Kategori layanan yang dipilih tidak ditemukan.',
        fieldErrors: { serviceCategoryId: 'Pilih kategori yang valid.' },
      });
      return;
    }

    let selectedServiceTitle = `Permintaan ${category.name}`;
    if (payload.serviceId) {
      const svcRows = await db
        .select()
        .from(services)
        .where(and(eq(services.id, payload.serviceId), isNull(services.deletedAt)))
        .limit(1);
      if (!svcRows[0]) {
        res.status(400).json({
          error: 'Layanan yang dipilih sudah tidak tersedia.',
          fieldErrors: { serviceId: 'Silakan pilih layanan lain.' },
        });
        return;
      }
      selectedServiceTitle = svcRows[0].name;
    }

    const result = await db.transaction(async (tx) => {
      const [inquiry] = await tx
        .insert(inquiries)
        .values({
          customerName: payload.customerName.trim(),
          email: payload.email.trim().toLowerCase(),
          whatsapp: payload.whatsapp.trim(),
          serviceCategoryId: category.id,
          serviceId: payload.serviceId,
          description: payload.description.trim(),
          budgetRange: payload.budgetRange.trim() || 'Akan didiskusikan',
          preferredDeadline: payload.preferredDeadline.trim(),
          serverDetails: isServerCategory ? payload.serverDetails : null,
          status: 'New Inquiry',
        })
        .returning();

      const countRows = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(orders);
      const nextSeq = (countRows[0]?.count ?? 0) + 1;
      const suffix = crypto.randomInt(10, 99);
      const orderCode = `${generateOrderCode(nextSeq)}-${suffix}`;

      const [order] = await tx
        .insert(orders)
        .values({
          orderCode,
          inquiryId: inquiry.id,
          customerName: inquiry.customerName,
          email: inquiry.email,
          whatsapp: inquiry.whatsapp,
          serviceCategoryId: category.id,
          serviceId: payload.serviceId,
          serviceTitle: selectedServiceTitle,
          description: inquiry.description,
          budgetRange: inquiry.budgetRange,
          preferredDeadline: inquiry.preferredDeadline,
          serverDetails: inquiry.serverDetails,
          status: 'New Inquiry',
          internalNotes: '',
        })
        .returning();

      await tx.insert(orderStatusHistories).values({
        orderId: order.id,
        fromStatus: '',
        toStatus: 'New Inquiry',
        note: 'Permintaan dikirim melalui situs web VampTech.',
        changedBy: 'customer',
      });

      return { inquiry, order };
    });

    const settings = await getSettingsMap();
    const waPhone = settings['whatsapp_number'] || '6281234567890';
    const messageLines = [
      `Halo VampTech, saya baru mengirim permintaan layanan.`,
      `Kode Order: ${result.order.orderCode}`,
      `Nama: ${result.order.customerName}`,
      `Kategori: ${category.name}`,
      `Layanan: ${selectedServiceTitle}`,
      `Deadline: ${result.order.preferredDeadline}`,
      `Budget: ${result.order.budgetRange}`,
      result.order.serverDetails
        ? `Detail Server: ${formatServerSummary(result.order.serverDetails)}`
        : null,
      `Catatan: ${result.order.description}`,
    ].filter(Boolean);

    res.status(201).json({
      orderCode: result.order.orderCode,
      serviceTitle: selectedServiceTitle,
      categoryName: category.name,
      status: result.order.status,
      whatsappUrl: buildWhatsappUrl(waPhone, messageLines.join('\n')),
      createdAt: result.order.createdAt,
    });
  } catch (error) {
    console.error('Failed to submit inquiry:', error);
    res.status(500).json({ error: 'Permintaan belum dapat dikirim saat ini. Silakan coba lagi.' });
  }
});

// Secure order status check: requires both orderCode AND matching customer email (no internal notes leaked)
app.post('/api/orders/track', rateLimit(20, 60_000), async (req, res) => {
  try {
    const schema = z.object({
      orderCode: z.string().trim().min(4).max(40),
      email: z.string().trim().email().max(180),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Mohon masukkan kode pesanan dan alamat email yang valid.' });
      return;
    }

    const code = parsed.data.orderCode.toUpperCase();
    const email = parsed.data.email.toLowerCase();

    const matched = await db
      .select({
        id: orders.id,
        orderCode: orders.orderCode,
        serviceTitle: orders.serviceTitle,
        status: orders.status,
        preferredDeadline: orders.preferredDeadline,
        quotedPrice: orders.quotedPrice,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .where(and(eq(orders.orderCode, code), eq(orders.email, email), isNull(orders.deletedAt)))
      .limit(1);

    const order = matched[0];
    if (!order) {
      res.status(404).json({ error: 'Tidak ada pesanan yang cocok dengan kode dan email tersebut.' });
      return;
    }

    const histories = await db
      .select({
        id: orderStatusHistories.id,
        toStatus: orderStatusHistories.toStatus,
        note: orderStatusHistories.note,
        createdAt: orderStatusHistories.createdAt,
      })
      .from(orderStatusHistories)
      .where(eq(orderStatusHistories.orderId, order.id))
      .orderBy(desc(orderStatusHistories.createdAt));

    res.json({
      order: {
        orderCode: order.orderCode,
        serviceTitle: order.serviceTitle,
        status: order.status,
        preferredDeadline: order.preferredDeadline,
        quotedPrice: order.quotedPrice,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        histories,
      },
    });
  } catch (error) {
    console.error('Order tracking lookup failed:', error);
    res.status(500).json({ error: 'Tidak dapat memeriksa status pesanan saat ini.' });
  }
});

// =====================
// ADMIN API ROUTES
// =====================

app.get('/api/admin/me', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  res.json({ user: req.appUser });
});

app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [inquiryCountRows, allOrders, recentInquiries, recentOrders] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(inquiries),
      db
        .select({
          status: orders.status,
        })
        .from(orders)
        .where(isNull(orders.deletedAt)),
      db
        .select({
          id: inquiries.id,
          customerName: inquiries.customerName,
          email: inquiries.email,
          whatsapp: inquiries.whatsapp,
          serviceCategoryId: inquiries.serviceCategoryId,
          serviceId: inquiries.serviceId,
          categoryName: serviceCategories.name,
          description: inquiries.description,
          budgetRange: inquiries.budgetRange,
          preferredDeadline: inquiries.preferredDeadline,
          serverDetails: inquiries.serverDetails,
          status: inquiries.status,
          createdAt: inquiries.createdAt,
        })
        .from(inquiries)
        .leftJoin(serviceCategories, eq(inquiries.serviceCategoryId, serviceCategories.id))
        .orderBy(desc(inquiries.createdAt))
        .limit(6),
      db
        .select({
          id: orders.id,
          orderCode: orders.orderCode,
          inquiryId: orders.inquiryId,
          customerName: orders.customerName,
          email: orders.email,
          whatsapp: orders.whatsapp,
          serviceCategoryId: orders.serviceCategoryId,
          serviceId: orders.serviceId,
          serviceTitle: orders.serviceTitle,
          categoryName: serviceCategories.name,
          description: orders.description,
          budgetRange: orders.budgetRange,
          preferredDeadline: orders.preferredDeadline,
          serverDetails: orders.serverDetails,
          status: orders.status,
          quotedPrice: orders.quotedPrice,
          internalNotes: orders.internalNotes,
          createdAt: orders.createdAt,
          updatedAt: orders.updatedAt,
        })
        .from(orders)
        .leftJoin(serviceCategories, eq(orders.serviceCategoryId, serviceCategories.id))
        .where(isNull(orders.deletedAt))
        .orderBy(desc(orders.createdAt))
        .limit(6),
    ]);

    const activeProjects = allOrders.filter((o) =>
      (ACTIVE_ORDER_STATUSES as readonly string[]).includes(o.status),
    ).length;
    const completedProjects = allOrders.filter((o) => o.status === 'Completed').length;

    res.json({
      metrics: {
        totalInquiries: inquiryCountRows[0]?.count ?? 0,
        totalOrders: allOrders.length,
        activeProjects,
        completedProjects,
      },
      recentInquiries,
      recentOrders,
    });
  } catch (error) {
    console.error('Admin overview failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat ringkasan dasbor.' });
  }
});

// Admin Orders
app.get('/api/admin/orders', requireAuth, requireAdmin, async (req, res) => {
  try {
    const statusFilter = typeof req.query['status'] === 'string' ? req.query['status'].trim() : '';
    const rows = await db
      .select({
        id: orders.id,
        orderCode: orders.orderCode,
        inquiryId: orders.inquiryId,
        customerName: orders.customerName,
        email: orders.email,
        whatsapp: orders.whatsapp,
        serviceCategoryId: orders.serviceCategoryId,
        serviceId: orders.serviceId,
        serviceTitle: orders.serviceTitle,
        categoryName: serviceCategories.name,
        description: orders.description,
        budgetRange: orders.budgetRange,
        preferredDeadline: orders.preferredDeadline,
        serverDetails: orders.serverDetails,
        status: orders.status,
        quotedPrice: orders.quotedPrice,
        internalNotes: orders.internalNotes,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .leftJoin(serviceCategories, eq(orders.serviceCategoryId, serviceCategories.id))
      .where(
        statusFilter && statusFilter !== 'all' && isValidOrderStatus(statusFilter)
          ? and(isNull(orders.deletedAt), eq(orders.status, statusFilter))
          : isNull(orders.deletedAt),
      )
      .orderBy(desc(orders.createdAt));

    res.json({ orders: rows });
  } catch (error) {
    console.error('Admin orders fetch failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat daftar pesanan.' });
  }
});

app.get('/api/admin/orders/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID pesanan tidak valid.' });
      return;
    }

    const matched = await db
      .select({
        id: orders.id,
        orderCode: orders.orderCode,
        inquiryId: orders.inquiryId,
        customerName: orders.customerName,
        email: orders.email,
        whatsapp: orders.whatsapp,
        serviceCategoryId: orders.serviceCategoryId,
        serviceId: orders.serviceId,
        serviceTitle: orders.serviceTitle,
        categoryName: serviceCategories.name,
        description: orders.description,
        budgetRange: orders.budgetRange,
        preferredDeadline: orders.preferredDeadline,
        serverDetails: orders.serverDetails,
        status: orders.status,
        quotedPrice: orders.quotedPrice,
        internalNotes: orders.internalNotes,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .leftJoin(serviceCategories, eq(orders.serviceCategoryId, serviceCategories.id))
      .where(and(eq(orders.id, id), isNull(orders.deletedAt)))
      .limit(1);

    if (!matched[0]) {
      res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
      return;
    }

    const histories = await db
      .select()
      .from(orderStatusHistories)
      .where(eq(orderStatusHistories.orderId, id))
      .orderBy(desc(orderStatusHistories.createdAt));

    res.json({ order: { ...matched[0], histories } });
  } catch (error) {
    console.error('Admin order detail failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat detail pesanan.' });
  }
});

app.patch('/api/admin/orders/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID pesanan tidak valid.' });
      return;
    }

    const schema = z.object({
      status: z.enum(ORDER_STATUSES).optional(),
      internalNotes: z.string().max(4000).optional(),
      quotedPrice: z.number().int().min(0).max(100_000_000).nullable().optional(),
      historyNote: z.string().max(500).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Data pembaruan pesanan tidak valid.' });
      return;
    }

    const updatedOrder = await db.transaction(async (tx) => {
      const existingRows = await tx
        .select()
        .from(orders)
        .where(and(eq(orders.id, id), isNull(orders.deletedAt)))
        .limit(1);
      const existing = existingRows[0];
      if (!existing) return null;

      const nextStatus = parsed.data.status ?? existing.status;
      const [updated] = await tx
        .update(orders)
        .set({
          status: nextStatus,
          internalNotes:
            parsed.data.internalNotes !== undefined
              ? parsed.data.internalNotes
              : existing.internalNotes,
          quotedPrice:
            parsed.data.quotedPrice !== undefined ? parsed.data.quotedPrice : existing.quotedPrice,
          updatedAt: new Date(),
        })
        .where(eq(orders.id, id))
        .returning();

      if (existing.inquiryId && nextStatus !== existing.status) {
        await tx
          .update(inquiries)
          .set({ status: nextStatus, updatedAt: new Date() })
          .where(eq(inquiries.id, existing.inquiryId));
      }

      if (nextStatus !== existing.status || parsed.data.historyNote) {
        await tx.insert(orderStatusHistories).values({
          orderId: id,
          fromStatus: existing.status,
          toStatus: nextStatus,
          note:
            parsed.data.historyNote?.trim() ||
            `Status diperbarui dari ${getOrderStatusLabel(existing.status)} menjadi ${getOrderStatusLabel(nextStatus)}.`,
          changedBy: req.appUser?.email || 'admin',
        });
      }

      const histories = await tx
        .select()
        .from(orderStatusHistories)
        .where(eq(orderStatusHistories.orderId, id))
        .orderBy(desc(orderStatusHistories.createdAt));

      return { ...updated, histories };
    });

    if (!updatedOrder) {
      res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
      return;
    }

    res.json({ order: updatedOrder });
  } catch (error) {
    console.error('Admin order update failed:', error);
    res.status(500).json({ error: 'Tidak dapat memperbarui pesanan.' });
  }
});

// Admin Categories
app.get('/api/admin/categories', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(serviceCategories)
      .orderBy(asc(serviceCategories.sortOrder), asc(serviceCategories.id));
    res.json({ categories: rows });
  } catch (error) {
    console.error('Admin categories failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat kategori.' });
  }
});

app.post('/api/admin/categories', requireAuth, requireAdmin, async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2).max(80),
      description: z.string().trim().max(400).optional().default(''),
      sortOrder: z.number().int().min(0).max(999).optional().default(10),
      isActive: z.boolean().optional().default(true),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Mohon masukkan nama kategori yang valid.' });
      return;
    }
    const slug = slugify(parsed.data.name);
    const [created] = await db
      .insert(serviceCategories)
      .values({ ...parsed.data, slug })
      .returning();
    res.status(201).json({ category: created });
  } catch (error) {
    console.error('Create category failed:', error);
    res.status(500).json({ error: 'Tidak dapat membuat kategori (nama mungkin sudah digunakan).' });
  }
});

// Admin Services CRUD
const serviceInputSchema = z.object({
  categoryId: z.number().int().positive(),
  name: z.string().trim().min(2).max(120),
  shortDescription: z.string().trim().min(5).max(240),
  description: z.string().trim().min(5).max(3000),
  priceMin: z.number().int().min(0).max(100_000_000),
  priceMax: z.number().int().min(0).max(100_000_000).nullable().optional(),
  priceUnit: z.string().trim().max(30).nullable().optional(),
  priceLabel: z.string().trim().max(60).optional(),
  estimatedDelivery: z.string().trim().min(1).max(60),
  thumbnailUrl: z.string().trim().max(500).optional().default(''),
  features: z.array(z.string().trim().min(1).max(200)).max(15).optional().default([]),
  deliverables: z.array(z.string().trim().min(1).max(200)).max(15).optional().default([]),
  requirements: z.array(z.string().trim().min(1).max(200)).max(15).optional().default([]),
  isServerService: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  isAvailable: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(999).optional().default(50),
});

app.get('/api/admin/services', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: services.id,
        categoryId: services.categoryId,
        categoryName: serviceCategories.name,
        categorySlug: serviceCategories.slug,
        slug: services.slug,
        name: services.name,
        shortDescription: services.shortDescription,
        description: services.description,
        priceLabel: services.priceLabel,
        priceMin: services.priceMin,
        priceMax: services.priceMax,
        priceUnit: services.priceUnit,
        estimatedDelivery: services.estimatedDelivery,
        thumbnailUrl: services.thumbnailUrl,
        features: services.features,
        deliverables: services.deliverables,
        requirements: services.requirements,
        faqs: services.faqs,
        isServerService: services.isServerService,
        isFeatured: services.isFeatured,
        isAvailable: services.isAvailable,
        sortOrder: services.sortOrder,
      })
      .from(services)
      .innerJoin(serviceCategories, eq(services.categoryId, serviceCategories.id))
      .where(isNull(services.deletedAt))
      .orderBy(asc(services.sortOrder), asc(services.id));
    res.json({ services: rows });
  } catch (error) {
    console.error('Admin services fetch failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat layanan.' });
  }
});

app.post('/api/admin/services', requireAuth, requireAdmin, async (req, res) => {
  try {
    const parsed = serviceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Mohon lengkapi semua kolom layanan yang wajib diisi.' });
      return;
    }
    const data = parsed.data;
    if (data.thumbnailUrl && !isSafeImageUrl(data.thumbnailUrl)) {
      res.status(400).json({ error: 'URL thumbnail harus berupa tautan http(s) atau path relatif yang aman.' });
      return;
    }
    const computedPriceLabel =
      data.priceLabel?.trim() ||
      formatPriceRange(data.priceMin, data.priceMax ?? null, data.priceUnit);
    const slug = `${slugify(data.name)}-${crypto.randomInt(10, 99)}`;

    const [created] = await db
      .insert(services)
      .values({
        categoryId: data.categoryId,
        slug,
        name: data.name,
        shortDescription: data.shortDescription,
        description: data.description,
        priceLabel: computedPriceLabel,
        priceMin: data.priceMin,
        priceMax: data.priceMax ?? null,
        priceUnit: data.priceUnit ?? '',
        estimatedDelivery: data.estimatedDelivery,
        thumbnailUrl: data.thumbnailUrl,
        features: data.features,
        deliverables: data.deliverables,
        requirements: data.requirements,
        faqs: [],
        isServerService: data.isServerService,
        isFeatured: data.isFeatured,
        isAvailable: data.isAvailable,
        sortOrder: data.sortOrder,
      })
      .returning();

    res.status(201).json({ service: created });
  } catch (error) {
    console.error('Create service failed:', error);
    res.status(500).json({ error: 'Tidak dapat membuat layanan.' });
  }
});

app.patch('/api/admin/services/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID layanan tidak valid.' });
      return;
    }
    const parsed = serviceInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Data pembaruan layanan tidak valid.' });
      return;
    }
    const existingRows = await db
      .select()
      .from(services)
      .where(and(eq(services.id, id), isNull(services.deletedAt)))
      .limit(1);
    const existing = existingRows[0];
    if (!existing) {
      res.status(404).json({ error: 'Layanan tidak ditemukan.' });
      return;
    }

    const patch = parsed.data;
    if (patch.thumbnailUrl && !isSafeImageUrl(patch.thumbnailUrl)) {
      res.status(400).json({ error: 'URL thumbnail harus berupa tautan http(s) atau path relatif yang aman.' });
      return;
    }

    const nextMin = patch.priceMin ?? existing.priceMin;
    const nextMax = patch.priceMax !== undefined ? patch.priceMax : existing.priceMax;
    const nextUnit = patch.priceUnit !== undefined ? patch.priceUnit : existing.priceUnit;
    const nextPriceLabel =
      patch.priceLabel?.trim() || formatPriceRange(nextMin, nextMax ?? null, nextUnit);

    const [updated] = await db
      .update(services)
      .set({
        ...patch,
        priceMin: nextMin,
        priceMax: nextMax,
        priceUnit: nextUnit,
        priceLabel: nextPriceLabel,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();

    res.json({ service: updated });
  } catch (error) {
    console.error('Update service failed:', error);
    res.status(500).json({ error: 'Tidak dapat memperbarui layanan.' });
  }
});

app.delete('/api/admin/services/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID layanan tidak valid.' });
      return;
    }
    const [deleted] = await db
      .update(services)
      .set({ deletedAt: new Date(), isAvailable: false, updatedAt: new Date() })
      .where(and(eq(services.id, id), isNull(services.deletedAt)))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: 'Layanan tidak ditemukan.' });
      return;
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('Delete service failed:', error);
    res.status(500).json({ error: 'Tidak dapat menghapus layanan.' });
  }
});

// Admin Portfolio CRUD
const portfolioInputSchema = z.object({
  categoryId: z.number().int().positive(),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(2000),
  thumbnailUrl: z.string().trim().max(500).optional().default(''),
  technologies: z.array(z.string().trim().min(1).max(60)).max(12).optional().default([]),
  projectDate: z.string().trim().min(4).max(20).optional().default('2026'),
  projectUrl: z.string().trim().max(500).optional().default(''),
  isFeatured: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(999).optional().default(50),
});

app.get('/api/admin/portfolio', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: portfolioProjects.id,
        categoryId: portfolioProjects.categoryId,
        categoryName: serviceCategories.name,
        categorySlug: serviceCategories.slug,
        slug: portfolioProjects.slug,
        title: portfolioProjects.title,
        description: portfolioProjects.description,
        thumbnailUrl: portfolioProjects.thumbnailUrl,
        technologies: portfolioProjects.technologies,
        projectDate: portfolioProjects.projectDate,
        projectUrl: portfolioProjects.projectUrl,
        isFeatured: portfolioProjects.isFeatured,
        isPublished: portfolioProjects.isPublished,
        sortOrder: portfolioProjects.sortOrder,
      })
      .from(portfolioProjects)
      .innerJoin(serviceCategories, eq(portfolioProjects.categoryId, serviceCategories.id))
      .where(isNull(portfolioProjects.deletedAt))
      .orderBy(asc(portfolioProjects.sortOrder), desc(portfolioProjects.id));
    res.json({ portfolio: rows });
  } catch (error) {
    console.error('Admin portfolio fetch failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat proyek portofolio.' });
  }
});

app.post('/api/admin/portfolio', requireAuth, requireAdmin, async (req, res) => {
  try {
    const parsed = portfolioInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Mohon lengkapi semua kolom proyek yang wajib diisi.' });
      return;
    }
    const data = parsed.data;
    if (data.thumbnailUrl && !isSafeImageUrl(data.thumbnailUrl)) {
      res.status(400).json({ error: 'URL thumbnail tidak valid.' });
      return;
    }
    if (data.projectUrl && !isSafeHttpUrl(data.projectUrl)) {
      res.status(400).json({ error: 'URL proyek harus diawali http:// atau https://.' });
      return;
    }

    const [created] = await db
      .insert(portfolioProjects)
      .values({
        ...data,
        slug: `${slugify(data.title)}-${crypto.randomInt(10, 99)}`,
      })
      .returning();
    res.status(201).json({ project: created });
  } catch (error) {
    console.error('Create portfolio project failed:', error);
    res.status(500).json({ error: 'Tidak dapat membuat proyek portofolio.' });
  }
});

app.patch('/api/admin/portfolio/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID proyek tidak valid.' });
      return;
    }
    const parsed = portfolioInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Data pembaruan proyek tidak valid.' });
      return;
    }
    if (parsed.data.thumbnailUrl && !isSafeImageUrl(parsed.data.thumbnailUrl)) {
      res.status(400).json({ error: 'URL thumbnail tidak valid.' });
      return;
    }
    if (parsed.data.projectUrl && !isSafeHttpUrl(parsed.data.projectUrl)) {
      res.status(400).json({ error: 'URL proyek harus diawali http:// atau https://.' });
      return;
    }

    const [updated] = await db
      .update(portfolioProjects)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(and(eq(portfolioProjects.id, id), isNull(portfolioProjects.deletedAt)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Proyek tidak ditemukan.' });
      return;
    }
    res.json({ project: updated });
  } catch (error) {
    console.error('Update portfolio project failed:', error);
    res.status(500).json({ error: 'Tidak dapat memperbarui proyek portofolio.' });
  }
});

app.delete('/api/admin/portfolio/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID proyek tidak valid.' });
      return;
    }
    const [deleted] = await db
      .update(portfolioProjects)
      .set({ deletedAt: new Date(), isPublished: false, updatedAt: new Date() })
      .where(and(eq(portfolioProjects.id, id), isNull(portfolioProjects.deletedAt)))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: 'Proyek tidak ditemukan.' });
      return;
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('Delete portfolio project failed:', error);
    res.status(500).json({ error: 'Tidak dapat menghapus proyek portofolio.' });
  }
});

// Admin Image Upload (base64 validated with magic bytes, max 3MB)
app.post('/api/admin/upload', requireAuth, requireAdmin, (req, res) => {
  try {
    const { dataUrl } = req.body ?? {};
    if (typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Data gambar tidak ditemukan.' });
      return;
    }
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Hanya gambar PNG, JPEG, atau WebP yang diterima.' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Ukuran gambar maksimal 3MB.' });
      return;
    }

    // Verify file magic bytes match declared MIME
    const isPng = buffer.length > 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    const isJpeg = buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isWebp =
      buffer.length > 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP';

    if ((mime === 'image/png' && !isPng) || (mime === 'image/jpeg' && !isJpeg) || (mime === 'image/webp' && !isWebp)) {
      res.status(400).json({ error: 'Header berkas gambar tidak sesuai dengan formatnya.' });
      return;
    }

    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const filename = `vt-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const targetPath = path.resolve(uploadsDir, filename);
    if (!targetPath.startsWith(uploadsDir + path.sep)) {
      res.status(400).json({ error: 'Lokasi unggahan tidak valid.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/api/uploads/${filename}` });
  } catch (error) {
    console.error('Upload failed:', error);
    res.status(500).json({ error: 'Tidak dapat menyimpan gambar yang diunggah.' });
  }
});

// Admin FAQs CRUD
app.get('/api/admin/faqs', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(faqs).orderBy(asc(faqs.sortOrder), asc(faqs.id));
    res.json({ faqs: rows });
  } catch (error) {
    console.error('Admin FAQs fetch failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat daftar FAQ.' });
  }
});

app.post('/api/admin/faqs', requireAuth, requireAdmin, async (req, res) => {
  try {
    const schema = z.object({
      question: z.string().trim().min(5).max(300),
      answer: z.string().trim().min(5).max(2000),
      category: z.string().trim().max(60).optional().default('Umum'),
      sortOrder: z.number().int().min(0).max(999).optional().default(10),
      isPublished: z.boolean().optional().default(true),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Mohon isi pertanyaan dan jawaban.' });
      return;
    }
    const [created] = await db.insert(faqs).values(parsed.data).returning();
    res.status(201).json({ faq: created });
  } catch (error) {
    console.error('Create FAQ failed:', error);
    res.status(500).json({ error: 'Tidak dapat menambahkan FAQ.' });
  }
});

app.patch('/api/admin/faqs/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID FAQ tidak valid.' });
      return;
    }
    const schema = z.object({
      question: z.string().trim().min(5).max(300).optional(),
      answer: z.string().trim().min(5).max(2000).optional(),
      category: z.string().trim().max(60).optional(),
      sortOrder: z.number().int().min(0).max(999).optional(),
      isPublished: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Data pembaruan FAQ tidak valid.' });
      return;
    }
    const [updated] = await db
      .update(faqs)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(faqs.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'FAQ tidak ditemukan.' });
      return;
    }
    res.json({ faq: updated });
  } catch (error) {
    console.error('Update FAQ failed:', error);
    res.status(500).json({ error: 'Tidak dapat memperbarui FAQ.' });
  }
});

app.delete('/api/admin/faqs/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID FAQ tidak valid.' });
      return;
    }
    await db.delete(faqs).where(eq(faqs.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('Delete FAQ failed:', error);
    res.status(500).json({ error: 'Tidak dapat menghapus FAQ.' });
  }
});

// Admin Site Settings
app.get('/api/admin/settings', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(siteSettings).orderBy(asc(siteSettings.group), asc(siteSettings.id));
    res.json({ settings: rows });
  } catch (error) {
    console.error('Admin settings fetch failed:', error);
    res.status(500).json({ error: 'Tidak dapat memuat pengaturan.' });
  }
});

app.put('/api/admin/settings', requireAuth, requireAdmin, async (req, res) => {
  try {
    const schema = z.object({
      entries: z.array(
        z.object({
          key: z.string().trim().min(1).max(80),
          value: z.string().max(2000),
        }),
      ),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Data pengaturan tidak valid.' });
      return;
    }

    await db.transaction(async (tx) => {
      for (const entry of parsed.data.entries) {
        if (entry.key.startsWith('social_') && entry.value.trim() && !isSafeHttpUrl(entry.value)) {
          continue;
        }
        await tx
          .update(siteSettings)
          .set({ value: entry.value.trim(), updatedAt: new Date() })
          .where(eq(siteSettings.key, entry.key));
      }
    });

    const rows = await db.select().from(siteSettings).orderBy(asc(siteSettings.group), asc(siteSettings.id));
    res.json({ settings: rows });
  } catch (error) {
    console.error('Update settings failed:', error);
    res.status(500).json({ error: 'Tidak dapat menyimpan pengaturan.' });
  }
});

// Frontend middleware / static serving
async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        res.status(404).json({ error: 'Sumber daya tidak ditemukan.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env['PORT'] || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`VampTech server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
