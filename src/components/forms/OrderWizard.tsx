'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Upload,
  X,
  FileText,
  Sparkles,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { StudioButton } from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';
import { formatINR, cn } from '@/lib/utils';
import type { PublicPackage } from '@/services/cms';
import type { LaunchCampaignSummary } from '@/services/campaign';

const STEPS = [
  'Personal Info',
  'Portfolio Type',
  'Design Style',
  'Sections',
  'Extra Features',
  'Budget & Date',
  'File Uploads',
  'Review & Submit',
];

const STYLE_TAGS = ['Minimal', 'Professional', 'Creative', 'Futuristic', 'Editorial', 'Bold Tech'];
const SECTION_OPTIONS = [
  'Introduction',
  'About',
  'Skills',
  'Education',
  'Experience',
  'Projects',
  'Certifications',
  'Resume',
  'Contact',
  'Social media links',
  'Achievements',
  'Other sections',
];
const FEATURE_OPTIONS = [
  'Contact form',
  'Resume download',
  'Project gallery',
  'Blog',
  'Animations',
  '3D elements',
  'Custom domain',
  'Other requirements',
];

interface UploadedItem {
  id: string;
  originalName: string;
  category: string;
  sizeBytes: number;
}

export function OrderWizard({
  packages,
  campaign,
  initialPackageSlug,
  initialOffer,
  defaultUser,
}: {
  packages: PublicPackage[];
  campaign: LaunchCampaignSummary;
  initialPackageSlug?: string;
  initialOffer?: string;
  defaultUser?: { name: string; email: string; phone: string | null } | null;
}) {
  const preselectedPkg = packages.find((p) => p.slug === initialPackageSlug);
  const startWithLaunch = initialOffer === 'launch-299';

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<{
    id: string;
    orderNumber: string;
    isLaunchOffer: boolean;
  } | null>(null);

  const [form, setForm] = useState({
    customerName: defaultUser?.name || '',
    customerEmail: defaultUser?.email || '',
    customerPhone: defaultUser?.phone || '',
    whatsappNumber: '',
    profession: '',
    organization: '',
    currentStage: 'STUDENT' as 'STUDENT' | 'FRESHER' | 'WORKING_PROFESSIONAL' | 'FREELANCER' | 'OTHER',
    portfolioType: (startWithLaunch
      ? 'BASIC_2D'
      : preselectedPkg?.category || 'BASIC_2D') as 'BASIC_2D' | 'ANIMATED' | 'INTERACTIVE_3D' | 'CUSTOM',
    packageId: startWithLaunch
      ? packages.find((p) => p.slug === 'starter-folio')?.id || ''
      : preselectedPkg?.id || packages[0]?.id || '',
    isLaunchOffer: startWithLaunch && campaign.isActive && (!campaign.databaseUnavailable ? campaign.isAvailable : true),
    theme: 'dark' as 'dark' | 'light' | 'hybrid',
    styles: ['Futuristic', 'Professional'] as string[],
    preferredColors: 'Obsidian dark, electric purple & blue highlights',
    otherDesignNotes: '',
    referenceUrlsRaw: '',
    selectedSections: ['Introduction', 'About', 'Skills', 'Education', 'Projects', 'Resume', 'Contact'] as string[],
    additionalFeatures: ['Resume download', 'Contact form'] as string[],
    budgetRange: startWithLaunch ? '₹299 Launch Offer' : '',
    preferredDeliveryDate: '',
    instructions: '',
  });

  const [uploadCategory, setUploadCategory] = useState('RESUME');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedItem[]>([]);

  const toggleItem = (arr: string[], item: string) =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const validateCurrentStep = (): boolean => {
    setError(null);
    if (step === 0) {
      if (form.customerName.trim().length < 2) return setError('Please enter your full name.'), false;
      if (!form.customerEmail.includes('@')) return setError('Please enter a valid email address.'), false;
      if (form.customerPhone.trim().length < 7) return setError('Please enter a valid phone number.'), false;
      if (form.profession.trim().length < 2) return setError('Please specify your profession or degree.'), false;
    }
    if (step === 3 && form.selectedSections.length === 0) {
      setError('Select at least one section for your portfolio.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 140, behavior: 'smooth' });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', uploadCategory);
      const res = await fetch('/api/uploads', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'File upload failed.');
      } else {
        setUploadedFiles((prev) => [
          ...prev,
          {
            id: data.file.id,
            originalName: data.file.originalName,
            category: data.file.category,
            sizeBytes: data.file.sizeBytes,
          },
        ]);
      }
    } catch {
      setError('Network error during file upload.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const referenceUrls = form.referenceUrlsRaw
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          customerPhone: form.customerPhone,
          whatsappNumber: form.whatsappNumber,
          profession: form.profession,
          organization: form.organization,
          currentStage: form.currentStage,
          portfolioType: form.portfolioType,
          packageId: form.packageId || null,
          isLaunchOffer: form.isLaunchOffer,
          designPreferences: {
            theme: form.theme,
            styles: form.styles,
            preferredColors: form.preferredColors,
            otherNotes: form.otherDesignNotes,
          },
          selectedSections: form.selectedSections,
          additionalFeatures: form.additionalFeatures,
          referenceUrls,
          budgetRange: form.budgetRange,
          preferredDeliveryDate: form.preferredDeliveryDate,
          instructions: form.instructions,
          uploadedFileIds: uploadedFiles.map((f) => f.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to submit order request.');
      } else {
        setOrderResult(data.order);
      }
    } catch {
      setError('Network error while submitting your order. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderResult) {
    return (
      <div className="glass-panel metallic-border mx-auto max-w-2xl rounded-3xl p-8 text-center sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <p className="mt-5 font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
          Order Request Received
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-white">
          Your Portfolio Brief Is In!
        </h2>
        <div className="mx-auto mt-6 inline-block rounded-2xl border border-violet-400/35 bg-violet-500/10 px-6 py-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
            Unique Order ID
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-white">
            {orderResult.orderNumber}
          </p>
        </div>
        <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-slate-300">
          No payment has been charged. Our team will review your requirements and share a clear
          written quotation{orderResult.isLaunchOffer ? ' (including Launch Offer eligibility)' : ''}{' '}
          shortly. Remember: Launch slots are officially confirmed only upon verified advance
          payment.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {defaultUser ? (
            <StudioButton href={`/dashboard/orders/${orderResult.id}`} variant="primary" size="md">
              Track Order in Dashboard
              <ArrowRight className="h-4 w-4" />
            </StudioButton>
          ) : (
            <StudioButton href="/register" variant="primary" size="md">
              Create Customer Account
              <ArrowRight className="h-4 w-4" />
            </StudioButton>
          )}
          <StudioButton href="/" variant="secondary" size="md">
            Back to Home
          </StudioButton>
        </div>
      </div>
    );
  }

  const inputClass =
    'w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none';

  return (
    <div className="mx-auto max-w-4xl">
      {/* Progress Stepper */}
      <div className="glass-panel mb-6 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono uppercase tracking-[0.16em] text-violet-300">
            Step {step + 1} of {STEPS.length} — {STEPS[step]}
          </span>
          <span className="font-mono">{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
        </div>
        <div className="mt-3 grid grid-cols-8 gap-1.5">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => idx < step && setStep(idx)}
              className={cn(
                'h-2 rounded-full transition-all',
                idx < step
                  ? 'cursor-pointer bg-violet-400'
                  : idx === step
                  ? 'bg-gradient-to-r from-violet-400 to-sky-400 shadow-[0_0_12px_rgba(139,92,246,0.7)]'
                  : 'bg-white/10'
              )}
              title={label}
              aria-label={`Step ${idx + 1}: ${label}`}
            />
          ))}
        </div>
      </div>

      {/* Form Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-9">
        {error && (
          <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.22 }}
            className="space-y-6"
          >
            {step === 0 && (
              <>
                <h2 className="font-display text-2xl font-bold text-white">Personal Information</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5">
                    <span className="text-xs text-slate-300">Full Name *</span>
                    <input
                      className={inputClass}
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      placeholder="Your full name"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs text-slate-300">Email Address *</span>
                    <input
                      type="email"
                      className={inputClass}
                      value={form.customerEmail}
                      onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                      placeholder="you@example.com"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs text-slate-300">Phone Number *</span>
                    <input
                      type="tel"
                      className={inputClass}
                      value={form.customerPhone}
                      onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      placeholder="+91 ..."
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs text-slate-300">WhatsApp Number</span>
                    <input
                      type="tel"
                      className={inputClass}
                      value={form.whatsappNumber}
                      onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                      placeholder="Optional"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs text-slate-300">Profession / Role *</span>
                    <input
                      className={inputClass}
                      value={form.profession}
                      onChange={(e) => setForm({ ...form, profession: e.target.value })}
                      placeholder="CS Student, Full-Stack Developer, Designer..."
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs text-slate-300">College or Company</span>
                    <input
                      className={inputClass}
                      value={form.organization}
                      onChange={(e) => setForm({ ...form, organization: e.target.value })}
                      placeholder="Optional"
                    />
                  </label>
                </div>
                <div>
                  <span className="text-xs text-slate-300">Current Status *</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[
                      ['STUDENT', 'Student'],
                      ['FRESHER', 'Fresher'],
                      ['WORKING_PROFESSIONAL', 'Working Professional'],
                      ['FREELANCER', 'Freelancer'],
                      ['OTHER', 'Other'],
                    ].map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() =>
                          setForm({ ...form, currentStage: val as typeof form.currentStage })
                        }
                        className={cn(
                          'rounded-xl border px-4 py-2 text-xs font-medium transition',
                          form.currentStage === val
                            ? 'border-violet-400/60 bg-violet-500/20 text-white'
                            : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h2 className="font-display text-2xl font-bold text-white">Choose Portfolio Type</h2>

                {campaign.isActive && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        isLaunchOffer: !form.isLaunchOffer,
                        portfolioType: 'BASIC_2D',
                        packageId: packages.find((p) => p.slug === 'starter-folio')?.id || form.packageId,
                        budgetRange: !form.isLaunchOffer ? '₹299 Launch Offer' : form.budgetRange,
                      })
                    }
                    className={cn(
                      'w-full rounded-2xl border p-5 text-left transition',
                      form.isLaunchOffer
                        ? 'border-violet-400/60 bg-gradient-to-r from-violet-600/20 to-sky-600/15'
                        : 'border-white/12 bg-white/[0.03] hover:border-violet-400/40'
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
                        <Sparkles className="h-4 w-4 text-violet-300" />
                        Launch Offer — Basic 2D Portfolio ({formatINR(campaign.launchPricePaise)})
                      </span>
                      <StudioBadge tone={form.isLaunchOffer ? 'emerald' : 'violet'}>
                        {form.isLaunchOffer ? 'Selected' : 'Apply Offer'}
                      </StudioBadge>
                    </div>
                    <p className="mt-2 text-xs text-slate-300">
                      ₹149.50 advance + ₹149.50 final payment. First {campaign.maxBookings} confirmed
                      bookings only. Excludes 3D, advanced animations, domain &amp; paid hosting.
                    </p>
                  </button>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  {packages.map((pkg) => {
                    const selected = !form.isLaunchOffer && form.packageId === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            isLaunchOffer: false,
                            packageId: pkg.id,
                            portfolioType: pkg.category,
                          })
                        }
                        className={cn(
                          'flex flex-col rounded-2xl border p-5 text-left transition',
                          selected
                            ? 'border-violet-400/65 bg-violet-500/15'
                            : 'border-white/10 bg-[#070912] hover:border-white/25'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-lg font-bold text-white">{pkg.name}</span>
                          <span className="font-mono text-sm font-semibold text-violet-300">
                            {pkg.isCustomQuote || pkg.pricePaise === null
                              ? 'Custom'
                              : formatINR(pkg.pricePaise)}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-slate-400">{pkg.tagline}</p>
                        <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                          {pkg.deliveryDaysMin}–{pkg.deliveryDaysMax} days · {pkg.revisionLimit} revisions
                        </p>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 className="font-display text-2xl font-bold text-white">Design Preferences</h2>
                <div>
                  <span className="text-xs text-slate-300">Theme Preference</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[
                      ['dark', 'Dark Theme'],
                      ['light', 'Light Theme'],
                      ['hybrid', 'Dark / Light Toggle'],
                    ].map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setForm({ ...form, theme: val as typeof form.theme })}
                        className={cn(
                          'rounded-xl border px-4 py-2 text-xs font-medium transition',
                          form.theme === val
                            ? 'border-violet-400/60 bg-violet-500/20 text-white'
                            : 'border-white/10 bg-white/[0.03] text-slate-300'
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-xs text-slate-300">Visual Style (select any)</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {STYLE_TAGS.map((style) => {
                      const active = form.styles.includes(style);
                      return (
                        <button
                          key={style}
                          type="button"
                          onClick={() => setForm({ ...form, styles: toggleItem(form.styles, style) })}
                          className={cn(
                            'rounded-xl border px-4 py-2 text-xs font-medium transition',
                            active
                              ? 'border-sky-400/60 bg-sky-500/20 text-white'
                              : 'border-white/10 bg-white/[0.03] text-slate-300'
                          )}
                        >
                          {active && <Check className="mr-1 inline h-3 w-3" />}
                          {style}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-300">Preferred Colors</span>
                  <input
                    className={inputClass}
                    value={form.preferredColors}
                    onChange={(e) => setForm({ ...form, preferredColors: e.target.value })}
                    placeholder="e.g., Black + electric purple + cyan, or minimal navy & white"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-300">Reference Website URLs (one per line)</span>
                  <textarea
                    rows={3}
                    className={inputClass}
                    value={form.referenceUrlsRaw}
                    onChange={(e) => setForm({ ...form, referenceUrlsRaw: e.target.value })}
                    placeholder="https://example.com"
                  />
                </label>
              </>
            )}

            {step === 3 && (
              <>
                <h2 className="font-display text-2xl font-bold text-white">Website Sections</h2>
                <p className="text-sm text-slate-400">Choose every section you want included in your portfolio.</p>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {SECTION_OPTIONS.map((sec) => {
                    const active = form.selectedSections.includes(sec);
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() =>
                          setForm({ ...form, selectedSections: toggleItem(form.selectedSections, sec) })
                        }
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-sm transition',
                          active
                            ? 'border-violet-400/55 bg-violet-500/18 text-white'
                            : 'border-white/10 bg-[#070912] text-slate-300 hover:border-white/25'
                        )}
                      >
                        <span
                          className={cn(
                            'flex h-4 w-4 items-center justify-center rounded border',
                            active ? 'border-violet-300 bg-violet-500 text-white' : 'border-white/25'
                          )}
                        >
                          {active && <Check className="h-3 w-3" />}
                        </span>
                        {sec}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <h2 className="font-display text-2xl font-bold text-white">Additional Features</h2>
                <p className="text-sm text-slate-400">
                  Note: Extras outside your selected package or Launch Offer will be itemized clearly on your quotation.
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {FEATURE_OPTIONS.map((feat) => {
                    const active = form.additionalFeatures.includes(feat);
                    return (
                      <button
                        key={feat}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            additionalFeatures: toggleItem(form.additionalFeatures, feat),
                          })
                        }
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-sm transition',
                          active
                            ? 'border-sky-400/55 bg-sky-500/18 text-white'
                            : 'border-white/10 bg-[#070912] text-slate-300 hover:border-white/25'
                        )}
                      >
                        <span
                          className={cn(
                            'flex h-4 w-4 items-center justify-center rounded border',
                            active ? 'border-sky-300 bg-sky-500 text-white' : 'border-white/25'
                          )}
                        >
                          {active && <Check className="h-3 w-3" />}
                        </span>
                        {feat}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 5 && (
              <>
                <h2 className="font-display text-2xl font-bold text-white">Budget &amp; Deadline</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5">
                    <span className="text-xs text-slate-300">Estimated Budget</span>
                    <input
                      className={inputClass}
                      value={form.budgetRange}
                      onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                      placeholder="e.g., ₹299, ₹1,500, ₹3,500, ₹8,000+"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs text-slate-300">Preferred Delivery Date</span>
                    <input
                      type="date"
                      className={inputClass}
                      value={form.preferredDeliveryDate}
                      onChange={(e) => setForm({ ...form, preferredDeliveryDate: e.target.value })}
                    />
                  </label>
                </div>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-300">Additional Instructions / Goals</span>
                  <textarea
                    rows={5}
                    className={inputClass}
                    value={form.instructions}
                    onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                    placeholder="Share your target job roles, GitHub/LinkedIn links, project highlights, or anything else we should know..."
                  />
                </label>
              </>
            )}

            {step === 6 && (
              <>
                <h2 className="font-display text-2xl font-bold text-white">Secure File Uploads</h2>
                <p className="text-sm text-slate-400">
                  Upload your resume, profile photo, project screenshots, logo, or references. Files
                  are validated and stored privately outside public web directories.
                </p>

                <div className="rounded-2xl border border-dashed border-violet-400/35 bg-[#070912] p-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#0d1020] px-3 py-2 text-xs text-white focus:outline-none"
                    >
                      <option value="RESUME">Resume (PDF/DOC/DOCX)</option>
                      <option value="PROFILE_PHOTO">Profile Photo (PNG/JPG/WebP)</option>
                      <option value="PROJECT_SCREENSHOT">Project Screenshot</option>
                      <option value="LOGO">Personal / Brand Logo</option>
                      <option value="REFERENCE">Design Reference</option>
                      <option value="DOCUMENT">Other Document</option>
                    </select>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-violet-500">
                      {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      {uploading ? 'Validating & Uploading…' : 'Choose File'}
                      <input
                        type="file"
                        className="sr-only"
                        disabled={uploading}
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,.txt"
                        onChange={handleFileUpload}
                      />
                    </label>
                  </div>
                  <p className="mt-3 text-[11px] text-slate-500">
                    Optional — you can also upload or share assets later via your Customer Dashboard.
                  </p>
                </div>

                {uploadedFiles.length > 0 && (
                  <ul className="space-y-2">
                    {uploadedFiles.map((f) => (
                      <li
                        key={f.id}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="h-4 w-4 shrink-0 text-violet-300" />
                          <span className="truncate font-medium text-white">{f.originalName}</span>
                          <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                            {f.category}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setUploadedFiles((prev) => prev.filter((x) => x.id !== f.id))}
                          className="ml-2 text-slate-400 hover:text-rose-300"
                          aria-label={`Remove ${f.originalName}`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}

            {step === 7 && (
              <>
                <h2 className="font-display text-2xl font-bold text-white">Review &amp; Submit</h2>
                <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#070912] p-5 text-sm sm:grid-cols-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Applicant</p>
                    <p className="mt-1 font-medium text-white">{form.customerName}</p>
                    <p className="text-xs text-slate-400">{form.customerEmail} · {form.customerPhone}</p>
                    <p className="mt-1 text-xs text-slate-300">{form.profession}{form.organization ? ` @ ${form.organization}` : ''}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Selection</p>
                    <p className="mt-1 font-medium text-violet-200">
                      {form.isLaunchOffer ? '₹299 Launch Offer (2D Portfolio)' : form.portfolioType}
                    </p>
                    <p className="text-xs text-slate-400">Theme: {form.theme} · Budget: {form.budgetRange || 'To be quoted'}</p>
                    <p className="mt-1 text-xs text-slate-400">Files attached: {uploadedFiles.length}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Sections</p>
                    <p className="mt-1 text-xs text-slate-300">{form.selectedSections.join(', ')}</p>
                  </div>
                  {form.additionalFeatures.length > 0 && (
                    <div className="sm:col-span-2">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Additional Features</p>
                      <p className="mt-1 text-xs text-slate-300">{form.additionalFeatures.join(', ')}</p>
                    </div>
                  )}
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Submitting this order brief does <strong>not</strong> charge your card or reserve
                    a paid slot automatically. You will review and approve your written quotation
                    first.
                  </span>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
          <button
            type="button"
            disabled={step === 0 || submitting}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          {step < STEPS.length - 1 ? (
            <StudioButton onClick={handleNext} variant="primary" size="md">
              Continue
              <ArrowRight className="h-4 w-4" />
            </StudioButton>
          ) : (
            <StudioButton onClick={handleSubmit} variant="primary" size="md" loading={submitting}>
              Submit Portfolio Request
              <CheckCircle2 className="h-4 w-4" />
            </StudioButton>
          )}
        </div>
      </div>
    </div>
  );
}
