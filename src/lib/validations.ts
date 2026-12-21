import { z } from 'zod';

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === 'http:' || u.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Please enter a valid http:// or https:// URL.' }
  );

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Enter a valid email address').max(160),
  phone: z.string().trim().min(7, 'Enter a valid phone number').max(20).optional().or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(20, 'Invalid reset token'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
});

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Valid email required').max(160),
  phone: z.string().trim().max(24).optional().or(z.literal('')),
  subject: z.string().trim().min(3, 'Subject is required').max(160),
  message: z.string().trim().min(10, 'Please include a short message (min 10 chars)').max(3000),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Full name is required').max(120),
  customerEmail: z.string().trim().email('Enter a valid email address').max(160),
  customerPhone: z.string().trim().min(7, 'Enter a valid phone number').max(24),
  whatsappNumber: z.string().trim().max(24).optional().or(z.literal('')),
  profession: z.string().trim().min(2, 'Profession is required').max(120),
  organization: z.string().trim().max(160).optional().or(z.literal('')),
  currentStage: z.enum(['STUDENT', 'FRESHER', 'WORKING_PROFESSIONAL', 'FREELANCER', 'OTHER']),
  portfolioType: z.enum(['BASIC_2D', 'ANIMATED', 'INTERACTIVE_3D', 'CUSTOM']),
  packageId: z.string().trim().optional().nullable(),
  isLaunchOffer: z.boolean().optional().default(false),
  designPreferences: z.object({
    theme: z.enum(['dark', 'light', 'hybrid']).default('dark'),
    styles: z.array(z.string().max(40)).max(10).default([]),
    preferredColors: z.string().trim().max(200).optional().default(''),
    otherNotes: z.string().trim().max(400).optional().default(''),
  }),
  selectedSections: z.array(z.string().max(60)).min(1, 'Select at least one section').max(20),
  additionalFeatures: z.array(z.string().max(60)).max(20).default([]),
  referenceUrls: z.array(optionalUrl).max(10).default([]),
  budgetRange: z.string().trim().max(80).optional().or(z.literal('')),
  preferredDeliveryDate: z.string().trim().optional().or(z.literal('')),
  instructions: z.string().trim().max(4000).optional().or(z.literal('')),
  uploadedFileIds: z.array(z.string().max(60)).max(20).default([]),
});

export const quotationLineItemSchema = z.object({
  title: z.string().trim().min(1).max(140),
  description: z.string().trim().max(300).optional().default(''),
  quantity: z.number().int().min(1).max(100).default(1),
  unitPriceRupees: z.number().min(0).max(10000000),
});

export const createQuotationSchema = z.object({
  orderId: z.string().min(1),
  packageId: z.string().optional().nullable(),
  isLaunchOffer: z.boolean().default(false),
  basePriceRupees: z.number().min(0).max(10000000),
  extrasTotalRupees: z.number().min(0).max(10000000).default(0),
  domainHostingRupees: z.number().min(0).max(10000000).default(0),
  discountRupees: z.number().min(0).max(10000000).default(0),
  estimatedDeliveryDays: z.number().int().min(1).max(365).default(7),
  revisionLimit: z.number().int().min(0).max(50).default(2),
  lineItems: z.array(quotationLineItemSchema).max(30).default([]),
  terms: z.string().trim().max(4000).optional().default(''),
  notes: z.string().trim().max(2000).optional().default(''),
  expiresAt: z.string().optional().nullable(),
  sendImmediately: z.boolean().default(true),
});

export const respondQuotationSchema = z.object({
  action: z.enum(['ACCEPT', 'REQUEST_CHANGES', 'REJECT']),
  feedback: z.string().trim().max(2000).optional().default(''),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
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
    'CANCELLED',
    'REJECTED',
  ]),
  note: z.string().trim().max(2000).optional().default(''),
  internalNotes: z.string().trim().max(4000).optional(),
  assignedDeliveryDate: z.string().optional().nullable(),
  liveSiteUrl: optionalUrl.optional().nullable(),
  deliveryNotes: z.string().trim().max(2000).optional(),
  sourceCodeUnlocked: z.boolean().optional(),
  sourceCodeFileId: z.string().optional().nullable(),
});

export const previewCreateSchema = z.object({
  orderId: z.string().min(1),
  title: z.string().trim().min(2).max(140),
  previewUrl: z.string().trim().url('Must be a valid http/https URL').refine((v) => v.startsWith('http://') || v.startsWith('https://')),
  notes: z.string().trim().max(2000).optional().default(''),
});

export const previewFeedbackSchema = z.object({
  action: z.enum(['APPROVE', 'REQUEST_REVISION']),
  feedback: z.string().trim().max(2000).optional().default(''),
});

export const messageSchema = z.object({
  body: z.string().trim().min(1, 'Message cannot be empty').max(4000),
});

export const manualPaymentSchema = z.object({
  orderId: z.string().min(1),
  quotationId: z.string().optional().nullable(),
  paymentType: z.enum(['ADVANCE', 'FINAL', 'FULL', 'MANUAL']),
  amountRupees: z.number().positive('Amount must be greater than zero').max(10000000),
  manualReference: z.string().trim().min(3, 'Transaction reference is required').max(160),
  manualEvidenceFileId: z.string().optional().nullable(),
  note: z.string().trim().max(1000).optional().default(''),
});

export const campaignUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  headline: z.string().trim().min(2).max(200),
  description: z.string().trim().min(10).max(2000),
  launchPriceRupees: z.number().min(0).max(1000000),
  advanceRupees: z.number().min(0).max(1000000),
  finalRupees: z.number().min(0).max(1000000),
  maxBookings: z.number().int().min(1).max(100000),
  isActive: z.boolean(),
  startsAt: z.string().optional().nullable(),
  endsAt: z.string().optional().nullable(),
  eligiblePackageIds: z.array(z.string()).default([]),
  includedFeatures: z.array(z.string().max(200)).default([]),
  excludedFeatures: z.array(z.string().max(200)).default([]),
  terms: z.array(z.string().max(400)).default([]),
});

export const packageUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(2).max(240),
  description: z.string().trim().min(10).max(2000),
  priceRupees: z.number().min(0).max(10000000).nullable(),
  isCustomQuote: z.boolean(),
  deliveryDaysMin: z.number().int().min(1).max(365),
  deliveryDaysMax: z.number().int().min(1).max(365),
  revisionLimit: z.number().int().min(0).max(50),
  badge: z.string().trim().max(40).nullable().optional(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
  features: z.array(z.string().max(200)).default([]),
  exclusions: z.array(z.string().max(200)).default([]),
});

export const settingsUpdateSchema = z.object({
  brandName: z.string().trim().min(1).max(80),
  tagline: z.string().trim().min(1).max(180),
  logoUrl: z.string().trim().max(500).nullable().optional(),
  announcementEnabled: z.boolean(),
  announcementText: z.string().trim().max(240),
  announcementLink: z.string().trim().max(300),
  contactEmail: z.string().trim().email().max(160),
  contactPhone: z.string().trim().max(30).nullable().optional(),
  whatsappNumber: z.string().trim().max(30).nullable().optional(),
  address: z.string().trim().max(400).nullable().optional(),
  socialLinks: z.record(z.string(), z.string().max(300)).optional().default({}),
  seoTitle: z.string().trim().min(2).max(160),
  seoDescription: z.string().trim().min(10).max(320),
  maintenanceMode: z.boolean(),
  maintenanceMessage: z.string().trim().max(600).nullable().optional(),
});

export const contentUpsertSchema = z.object({
  page: z.string().trim().min(1).max(60),
  sectionKey: z.string().trim().min(1).max(80),
  title: z.string().trim().max(240).nullable().optional(),
  subtitle: z.string().trim().max(500).nullable().optional(),
  body: z.string().trim().max(8000).nullable().optional(),
  data: z.record(z.string(), z.unknown()).optional().default({}),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('PUBLISHED'),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const projectUpsertSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(5).max(400),
  description: z.string().trim().min(10).max(3000),
  techStack: z.array(z.string().max(40)).default([]),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  demoUrl: z.string().trim().min(1).max(500),
  isDemo: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
  highlights: z.array(z.string().max(200)).default([]),
});

export const faqUpsertSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(3000),
  category: z.string().trim().min(2).max(60).default('General'),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});

export const testimonialUpsertSchema = z.object({
  id: z.string().optional(),
  authorName: z.string().trim().min(2).max(100),
  authorRole: z.string().trim().min(2).max(120),
  quote: z.string().trim().min(10).max(1200),
  rating: z.number().int().min(1).max(5).default(5),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});
