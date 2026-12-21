import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { OrderStatus, PackageCategory } from '@prisma/client';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(paise: number, options?: { showDecimals?: boolean }): string {
  const rupees = paise / 100;
  const hasFraction = paise % 100 !== 0;
  const showDecimals = options?.showDecimals ?? hasFraction;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(rupees);
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function isSafeHttpUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  try {
    const u = new URL(raw);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeInternalOrHttpUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  if (raw.startsWith('/') && !raw.startsWith('//')) return true;
  return isSafeHttpUrl(raw);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; stepIndex: number; description: string }
> = {
  NEW_REQUEST: {
    label: 'New Request',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    stepIndex: 0,
    description: 'Order request received and queued for review.',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    stepIndex: 1,
    description: 'Our studio team is reviewing your goals, assets, and scope.',
  },
  QUOTATION_SENT: {
    label: 'Quotation Sent',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    stepIndex: 2,
    description: 'A transparent quotation is waiting for your review and response.',
  },
  WAITING_FOR_ADVANCE: {
    label: 'Waiting for Advance',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    stepIndex: 3,
    description: 'Quotation accepted. Complete the advance payment to start development.',
  },
  CONFIRMED: {
    label: 'Confirmed',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    stepIndex: 4,
    description: 'Advance payment verified. Your portfolio slot is officially confirmed.',
  },
  DEVELOPMENT: {
    label: 'Development',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    stepIndex: 5,
    description: 'Our designers and engineers are actively building your website.',
  },
  PREVIEW_READY: {
    label: 'Preview Ready',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    stepIndex: 6,
    description: 'Your live preview is ready for review and feedback.',
  },
  REVISION: {
    label: 'Revision',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
    stepIndex: 7,
    description: 'We are incorporating your requested refinements.',
  },
  WAITING_FOR_FINAL_PAYMENT: {
    label: 'Waiting for Final Payment',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    stepIndex: 8,
    description: 'Preview approved! Complete final payment to unlock source code and delivery.',
  },
  COMPLETED: {
    label: 'Completed',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    stepIndex: 9,
    description: 'All payments verified and build finalized for handover.',
  },
  DELIVERED: {
    label: 'Delivered',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
    stepIndex: 10,
    description: 'Your live portfolio and source code package have been delivered.',
  },
  CANCELLED: {
    label: 'Cancelled',
    badgeClass: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
    stepIndex: -1,
    description: 'This order was cancelled.',
  },
  REJECTED: {
    label: 'Rejected',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    stepIndex: -1,
    description: 'This request could not be accepted.',
  },
};

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'NEW_REQUEST',
  'UNDER_REVIEW',
  'QUOTATION_SENT',
  'WAITING_FOR_ADVANCE',
  'CONFIRMED',
  'DEVELOPMENT',
  'PREVIEW_READY',
  'REVISION',
  'WAITING_FOR_FINAL_PAYMENT',
  'COMPLETED',
  'DELIVERED',
];

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  ...ORDER_STATUS_SEQUENCE,
  'CANCELLED',
  'REJECTED',
];

export const PACKAGE_CATEGORY_LABELS: Record<PackageCategory, string> = {
  BASIC_2D: 'Basic 2D Portfolio',
  ANIMATED: 'Animated Portfolio',
  INTERACTIVE_3D: 'Interactive 3D Portfolio',
  CUSTOM: 'Custom Portfolio',
};

export const CUSTOMER_STAGE_LABELS: Record<string, string> = {
  STUDENT: 'Student',
  FRESHER: 'Fresher',
  WORKING_PROFESSIONAL: 'Working Professional',
  FREELANCER: 'Freelancer',
  OTHER: 'Other',
};

export function generateCodeNumber(prefix: string): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < bytes.length; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `${prefix}-${year}-${suffix}`;
}

export function getAppBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
}
