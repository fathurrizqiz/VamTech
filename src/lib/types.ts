export const ORDER_STATUSES = [
  'New Inquiry',
  'Reviewing',
  'Waiting for Customer',
  'Approved',
  'In Progress',
  'Revision',
  'Completed',
  'Cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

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

export interface ServiceCategory {
  id: number;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ServiceItem {
  id: number;
  categoryId: number;
  categoryName?: string;
  categorySlug?: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  priceLabel: string;
  priceMin: number;
  priceMax: number | null;
  priceUnit: string | null;
  estimatedDelivery: string;
  thumbnailUrl: string | null;
  features: string[];
  deliverables: string[];
  requirements: string[];
  faqs: ServiceFaqItem[];
  isServerService: boolean;
  isFeatured: boolean;
  isAvailable: boolean;
  sortOrder: number;
}

export interface PortfolioImage {
  id: number;
  projectId: number;
  imageUrl: string;
  caption: string | null;
  sortOrder: number;
}

export interface PortfolioProject {
  id: number;
  categoryId: number;
  categoryName?: string;
  categorySlug?: string;
  slug: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  technologies: string[];
  projectDate: string;
  projectUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  images?: PortfolioImage[];
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface OrderHistoryEntry {
  id: number;
  orderId: number;
  fromStatus: string;
  toStatus: string;
  note: string;
  changedBy: string;
  createdAt: string;
}

export interface OrderRecord {
  id: number;
  orderCode: string;
  inquiryId: number | null;
  customerName: string;
  email: string;
  whatsapp: string;
  serviceCategoryId: number | null;
  serviceId: number | null;
  serviceTitle: string;
  categoryName?: string;
  description: string;
  budgetRange: string;
  preferredDeadline: string;
  serverDetails: ServerOrderDetails | null;
  status: OrderStatus;
  quotedPrice: number | null;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
  histories?: OrderHistoryEntry[];
}

export interface InquiryRecord {
  id: number;
  customerName: string;
  email: string;
  whatsapp: string;
  serviceCategoryId: number | null;
  serviceId: number | null;
  serviceName?: string;
  categoryName?: string;
  description: string;
  budgetRange: string;
  preferredDeadline: string;
  serverDetails: ServerOrderDetails | null;
  status: string;
  createdAt: string;
}

export interface SiteSettingsMap {
  [key: string]: string;
}

export interface PublicBootstrapData {
  categories: ServiceCategory[];
  services: ServiceItem[];
  portfolio: PortfolioProject[];
  faqs: FaqItem[];
  settings: SiteSettingsMap;
}

export interface AdminOverviewData {
  metrics: {
    totalInquiries: number;
    totalOrders: number;
    activeProjects: number;
    completedProjects: number;
  };
  recentInquiries: InquiryRecord[];
  recentOrders: OrderRecord[];
}
