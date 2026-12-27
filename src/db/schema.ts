import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServerOrderDetails {
  applicationFramework: string;
  programmingLanguage: string;
  serverProvider: string;
  operatingSystem: string;
  domainAvailability: string;
  databaseType: string;
  deploymentRequirements: string;
  repositoryUrl?: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').default(''),
  role: text('role').notNull().default('customer'), // 'admin' | 'customer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const serviceCategories = pgTable(
  'service_categories',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => ({
    sortIdx: index('service_categories_sort_idx').on(table.sortOrder),
  }),
);

export const services = pgTable(
  'services',
  {
    id: serial('id').primaryKey(),
    categoryId: integer('category_id')
      .references(() => serviceCategories.id, { onDelete: 'restrict' })
      .notNull(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    shortDescription: text('short_description').notNull().default(''),
    description: text('description').notNull().default(''),
    priceLabel: text('price_label').notNull(),
    priceMin: integer('price_min').notNull().default(0),
    priceMax: integer('price_max'),
    priceUnit: text('price_unit').default(''),
    estimatedDelivery: text('estimated_delivery').notNull().default('1–3 days'),
    thumbnailUrl: text('thumbnail_url').default(''),
    features: jsonb('features').$type<string[]>().notNull().default([]),
    deliverables: jsonb('deliverables').$type<string[]>().notNull().default([]),
    requirements: jsonb('requirements').$type<string[]>().notNull().default([]),
    faqs: jsonb('faqs').$type<ServiceFaqItem[]>().notNull().default([]),
    isServerService: boolean('is_server_service').notNull().default(false),
    isFeatured: boolean('is_featured').notNull().default(false),
    isAvailable: boolean('is_available').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    deletedAt: timestamp('deleted_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => ({
    categoryIdx: index('services_category_idx').on(table.categoryId),
    featuredIdx: index('services_featured_idx').on(table.isFeatured),
    sortIdx: index('services_sort_idx').on(table.sortOrder),
  }),
);

export const portfolioProjects = pgTable(
  'portfolio_projects',
  {
    id: serial('id').primaryKey(),
    categoryId: integer('category_id')
      .references(() => serviceCategories.id, { onDelete: 'restrict' })
      .notNull(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    thumbnailUrl: text('thumbnail_url').default(''),
    technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
    projectDate: text('project_date').notNull().default('2026'),
    projectUrl: text('project_url').default(''),
    isFeatured: boolean('is_featured').notNull().default(false),
    isPublished: boolean('is_published').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    deletedAt: timestamp('deleted_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => ({
    categoryIdx: index('portfolio_projects_category_idx').on(table.categoryId),
    publishedIdx: index('portfolio_projects_published_idx').on(table.isPublished),
  }),
);

export const portfolioImages = pgTable(
  'portfolio_images',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => portfolioProjects.id, { onDelete: 'cascade' })
      .notNull(),
    imageUrl: text('image_url').notNull(),
    caption: text('caption').default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    projectIdx: index('portfolio_images_project_idx').on(table.projectId),
  }),
);

export const inquiries = pgTable(
  'inquiries',
  {
    id: serial('id').primaryKey(),
    customerName: text('customer_name').notNull(),
    email: text('email').notNull(),
    whatsapp: text('whatsapp').notNull(),
    serviceCategoryId: integer('service_category_id').references(() => serviceCategories.id, {
      onDelete: 'set null',
    }),
    serviceId: integer('service_id').references(() => services.id, {
      onDelete: 'set null',
    }),
    description: text('description').notNull(),
    budgetRange: text('budget_range').notNull().default(''),
    preferredDeadline: text('preferred_deadline').notNull().default(''),
    serverDetails: jsonb('server_details').$type<ServerOrderDetails | null>(),
    status: text('status').notNull().default('New Inquiry'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => ({
    statusIdx: index('inquiries_status_idx').on(table.status),
    createdIdx: index('inquiries_created_idx').on(table.createdAt),
  }),
);

export const orders = pgTable(
  'orders',
  {
    id: serial('id').primaryKey(),
    orderCode: text('order_code').notNull().unique(),
    inquiryId: integer('inquiry_id').references(() => inquiries.id, {
      onDelete: 'set null',
    }),
    customerName: text('customer_name').notNull(),
    email: text('email').notNull(),
    whatsapp: text('whatsapp').notNull(),
    serviceCategoryId: integer('service_category_id').references(() => serviceCategories.id, {
      onDelete: 'set null',
    }),
    serviceId: integer('service_id').references(() => services.id, {
      onDelete: 'set null',
    }),
    serviceTitle: text('service_title').notNull(),
    description: text('description').notNull(),
    budgetRange: text('budget_range').notNull().default(''),
    preferredDeadline: text('preferred_deadline').notNull().default(''),
    serverDetails: jsonb('server_details').$type<ServerOrderDetails | null>(),
    status: text('status').notNull().default('New Inquiry'),
    quotedPrice: integer('quoted_price'),
    internalNotes: text('internal_notes').notNull().default(''),
    deletedAt: timestamp('deleted_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => ({
    statusIdx: index('orders_status_idx').on(table.status),
    orderCodeIdx: index('orders_code_idx').on(table.orderCode),
    createdIdx: index('orders_created_idx').on(table.createdAt),
  }),
);

export const orderStatusHistories = pgTable(
  'order_status_histories',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    fromStatus: text('from_status').notNull().default(''),
    toStatus: text('to_status').notNull(),
    note: text('note').notNull().default(''),
    changedBy: text('changed_by').notNull().default('system'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    orderIdx: index('order_status_histories_order_idx').on(table.orderId),
  }),
);

export const faqs = pgTable(
  'faqs',
  {
    id: serial('id').primaryKey(),
    question: text('question').notNull(),
    answer: text('answer').notNull(),
    category: text('category').notNull().default('General'),
    sortOrder: integer('sort_order').notNull().default(0),
    isPublished: boolean('is_published').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => ({
    sortIdx: index('faqs_sort_idx').on(table.sortOrder),
  }),
);

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: text('value').notNull().default(''),
  group: text('group').notNull().default('general'),
  label: text('label').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const serviceCategoriesRelations = relations(serviceCategories, ({ many }) => ({
  services: many(services),
  portfolioProjects: many(portfolioProjects),
  inquiries: many(inquiries),
  orders: many(orders),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  category: one(serviceCategories, {
    fields: [services.categoryId],
    references: [serviceCategories.id],
  }),
  inquiries: many(inquiries),
  orders: many(orders),
}));

export const portfolioProjectsRelations = relations(portfolioProjects, ({ one, many }) => ({
  category: one(serviceCategories, {
    fields: [portfolioProjects.categoryId],
    references: [serviceCategories.id],
  }),
  images: many(portfolioImages),
}));

export const portfolioImagesRelations = relations(portfolioImages, ({ one }) => ({
  project: one(portfolioProjects, {
    fields: [portfolioImages.projectId],
    references: [portfolioProjects.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  inquiry: one(inquiries, {
    fields: [orders.inquiryId],
    references: [inquiries.id],
  }),
  category: one(serviceCategories, {
    fields: [orders.serviceCategoryId],
    references: [serviceCategories.id],
  }),
  service: one(services, {
    fields: [orders.serviceId],
    references: [services.id],
  }),
  histories: many(orderStatusHistories),
}));

export const orderStatusHistoriesRelations = relations(orderStatusHistories, ({ one }) => ({
  order: one(orders, {
    fields: [orderStatusHistories.orderId],
    references: [orders.id],
  }),
}));
