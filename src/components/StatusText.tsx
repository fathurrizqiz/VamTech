import {
  CheckCircle2,
  Clock,
  Eye,
  MessageSquare,
  RefreshCw,
  ThumbsUp,
  XCircle,
  Sparkles,
} from 'lucide-react';
import type { OrderStatus } from '../lib/types.ts';
import { getOrderStatusLabel } from '../lib/validation.ts';

const STATUS_STYLES: Record<string, { text: string; icon: typeof Clock }> = {
  'New Inquiry': { text: 'text-[#2563EB]', icon: Sparkles },
  Reviewing: { text: 'text-[#1D4ED8]', icon: Eye },
  'Waiting for Customer': { text: 'text-[#B45309]', icon: MessageSquare },
  Approved: { text: 'text-[#16A34A]', icon: ThumbsUp },
  'In Progress': { text: 'text-[#2563EB]', icon: Clock },
  Revision: { text: 'text-[#B45309]', icon: RefreshCw },
  Completed: { text: 'text-[#16A34A]', icon: CheckCircle2 },
  Cancelled: { text: 'text-[#64748B]', icon: XCircle },
};

export function OrderStatusLabel({ status }: { status: OrderStatus | string }) {
  const cfg = STATUS_STYLES[status] ?? { text: 'text-[#64748B]', icon: Clock };
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${cfg.text}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
      <span>{getOrderStatusLabel(status)}</span>
    </span>
  );
}
