'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Trash2, Upload, Plus, Save } from 'lucide-react';
import { StudioButton } from '@/components/animations/MotionPrimitives';
import { ConfirmDialog } from '@/components/ui/Primitives';
import { DashboardSkeleton } from '@/components/loaders/Skeletons';
import { cn, formatINR } from '@/lib/utils';

type Tab = 'content' | 'packages' | 'projects' | 'faqs' | 'testimonials' | 'media' | 'enquiries';

export default function AdminCmsPage() {
  const [tab, setTab] = useState<Tab>('content');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [cms, setCms] = useState<{
    packages: Array<Record<string, unknown>>;
    contents: Array<Record<string, unknown>>;
    projects: Array<Record<string, unknown>>;
    faqs: Array<Record<string, unknown>>;
    testimonials: Array<Record<string, unknown>>;
    media: Array<Record<string, unknown>>;
    enquiries: Array<Record<string, unknown>>;
  }>({ packages: [], contents: [], projects: [], faqs: [], testimonials: [], media: [], enquiries: [] });

  const [confirmDel, setConfirmDel] = useState<{ url: string; label: string } | null>(null);

  // Content editor
  const [cPage, setCPage] = useState('home');
  const [cKey, setCKey] = useState('hero');
  const [cTitle, setCTitle] = useState('');
  const [cSubtitle, setCSubtitle] = useState('');
  const [cBody, setCBody] = useState('');
  const [cStatus, setCStatus] = useState<'PUBLISHED' | 'DRAFT'>('PUBLISHED');

  // FAQ quick form
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [faqCat, setFaqCat] = useState('General');

  // Testimonial quick form
  const [tName, setTName] = useState('');
  const [tRole, setTRole] = useState('');
  const [tQuote, setTQuote] = useState('');

  // Project quick form
  const [pSlug, setPSlug] = useState('');
  const [pTitle, setPTitle] = useState('');
  const [pCat, setPCat] = useState('2D Portfolio');
  const [pSummary, setPSummary] = useState('');
  const [pDemoUrl, setPDemoUrl] = useState('/work/demo/developer');
  const [pIsDemo, setPIsDemo] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/cms', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) setCms(json);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toast = (type: 'ok' | 'err', text: string) => setNotice({ type, text });

  const saveContent = async () => {
    const res = await fetch('/api/admin/cms/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: cPage, sectionKey: cKey, title: cTitle, subtitle: cSubtitle, body: cBody, status: cStatus, data: {}, sortOrder: 0 }),
    });
    const json = await res.json();
    if (!res.ok) toast('err', json.error || 'Failed to save content.');
    else {
      toast('ok', `Saved ${cPage}.${cKey} (${cStatus}).`);
      load();
    }
  };

  const updatePackagePrice = async (pkg: Record<string, unknown>, rupees: string, isActive: boolean) => {
    const res = await fetch(`/api/admin/cms/packages/${pkg.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: pkg.name,
        tagline: pkg.tagline,
        description: pkg.description,
        priceRupees: pkg.isCustomQuote ? null : Number(rupees),
        isCustomQuote: pkg.isCustomQuote,
        deliveryDaysMin: pkg.deliveryDaysMin,
        deliveryDaysMax: pkg.deliveryDaysMax,
        revisionLimit: pkg.revisionLimit,
        badge: pkg.badge,
        isFeatured: pkg.isFeatured,
        isActive,
        sortOrder: pkg.sortOrder,
        features: pkg.features || [],
        exclusions: pkg.exclusions || [],
      }),
    });
    if (res.ok) {
      toast('ok', `Updated package "${String(pkg.name)}".`);
      load();
    } else {
      toast('err', 'Could not update package.');
    }
  };

  const addFaq = async () => {
    const res = await fetch('/api/admin/cms/faqs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: faqQ, answer: faqA, category: faqCat, isPublished: true, sortOrder: 0 }),
    });
    if (res.ok) {
      setFaqQ('');
      setFaqA('');
      toast('ok', 'FAQ published.');
      load();
    } else toast('err', 'Invalid FAQ fields.');
  };

  const addTestimonial = async () => {
    const res = await fetch('/api/admin/cms/testimonials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authorName: tName, authorRole: tRole, quote: tQuote, rating: 5, isPublished: true, sortOrder: 0 }),
    });
    if (res.ok) {
      setTName('');
      setTRole('');
      setTQuote('');
      toast('ok', 'Verified testimonial published.');
      load();
    } else toast('err', 'Please complete all testimonial fields.');
  };

  const addProject = async () => {
    const res = await fetch('/api/admin/cms/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: pSlug,
        title: pTitle,
        category: pCat,
        summary: pSummary,
        description: pSummary,
        demoUrl: pDemoUrl,
        isDemo: pIsDemo,
        isFeatured: true,
        isPublished: true,
        techStack: [],
        highlights: [],
        sortOrder: 0,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setPSlug('');
      setPTitle('');
      setPSummary('');
      toast('ok', 'Showcase project added.');
      load();
    } else toast('err', json.error || 'Could not add project.');
  };

  const uploadMedia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('category', 'CMS_MEDIA');
    fd.append('title', file.name);
    const res = await fetch('/api/uploads', { method: 'POST', body: fd });
    const json = await res.json();
    if (res.ok) {
      toast('ok', `Media uploaded: ${json.file.url}`);
      load();
    } else toast('err', json.error || 'Upload failed.');
    e.target.value = '';
  };

  const runDelete = async () => {
    if (!confirmDel) return;
    const res = await fetch(confirmDel.url, { method: 'DELETE' });
    setConfirmDel(null);
    if (res.ok) {
      toast('ok', 'Item deleted.');
      load();
    } else toast('err', 'Delete failed.');
  };

  if (loading) return <DashboardSkeleton />;

  const inputCls = 'w-full rounded-xl border border-white/10 bg-[#070912] px-3 py-2 text-xs text-white focus:border-violet-400/60 focus:outline-none';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">CMS &amp; Website Content</h1>
        <p className="mt-1 text-xs text-slate-400">
          Update headlines, pricing, showcase projects, FAQs, verified testimonials, media assets, and contact enquiries without editing source code.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['content', 'Page Copy'],
            ['packages', 'Packages & Pricing'],
            ['projects', 'Projects'],
            ['faqs', 'FAQs'],
            ['testimonials', 'Testimonials'],
            ['media', 'Media Library'],
            ['enquiries', `Enquiries (${cms.enquiries.length})`],
          ] as Array<[Tab, string]>
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={cn(
              'rounded-xl border px-3.5 py-2 text-xs font-medium transition',
              tab === k ? 'border-violet-400/50 bg-violet-500/20 text-white' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {notice && (
        <div className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${notice.type === 'ok' ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200' : 'border-rose-500/35 bg-rose-500/10 text-rose-200'}`}>
          {notice.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {notice.text}
        </div>
      )}

      {tab === 'content' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">Edit / Publish Section</h2>
            <div className="grid grid-cols-2 gap-3">
              <input className={inputCls} value={cPage} onChange={(e) => setCPage(e.target.value)} placeholder="Page (e.g., home, about)" />
              <input className={inputCls} value={cKey} onChange={(e) => setCKey(e.target.value)} placeholder="Section key (e.g., hero)" />
            </div>
            <input className={inputCls} value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder="Heading / Title" />
            <input className={inputCls} value={cSubtitle} onChange={(e) => setCSubtitle(e.target.value)} placeholder="Subtitle" />
            <textarea rows={4} className={inputCls} value={cBody} onChange={(e) => setCBody(e.target.value)} placeholder="Body paragraph" />
            <select className={inputCls} value={cStatus} onChange={(e) => setCStatus(e.target.value as 'PUBLISHED' | 'DRAFT')}>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
            <StudioButton size="sm" variant="primary" onClick={saveContent}>
              <Save className="h-3.5 w-3.5" /> Save Section
            </StudioButton>
          </div>
          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">Existing Sections</h2>
            {cms.contents.map((c) => (
              <button
                key={String(c.id)}
                type="button"
                onClick={() => {
                  setCPage(String(c.page));
                  setCKey(String(c.sectionKey));
                  setCTitle(String(c.title || ''));
                  setCSubtitle(String(c.subtitle || ''));
                  setCBody(String(c.body || ''));
                  setCStatus((c.status as 'PUBLISHED' | 'DRAFT') || 'PUBLISHED');
                }}
                className="w-full rounded-xl border border-white/10 bg-[#070912] p-3 text-left text-xs hover:border-violet-400/40"
              >
                <p className="font-mono text-violet-300">{String(c.page)}.{String(c.sectionKey)} · {String(c.status)}</p>
                <p className="mt-1 truncate text-white">{String(c.title || '')}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'packages' && (
        <div className="grid gap-4 md:grid-cols-2">
          {cms.packages.map((pkg) => (
            <PackageQuickEditor key={String(pkg.id)} pkg={pkg} onSave={updatePackagePrice} />
          ))}
        </div>
      )}

      {tab === 'projects' && (
        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">Add Showcase Project</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className={inputCls} value={pSlug} onChange={(e) => setPSlug(e.target.value)} placeholder="slug-lowercase" />
              <input className={inputCls} value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="Project Title" />
              <input className={inputCls} value={pCat} onChange={(e) => setPCat(e.target.value)} placeholder="Category" />
              <input className={inputCls} value={pDemoUrl} onChange={(e) => setPDemoUrl(e.target.value)} placeholder="Demo URL (/work/demo/...)" />
            </div>
            <textarea rows={2} className={inputCls} value={pSummary} onChange={(e) => setPSummary(e.target.value)} placeholder="Short summary" />
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input type="checkbox" checked={pIsDemo} onChange={(e) => setPIsDemo(e.target.checked)} />
              Label publicly as Demonstration Project
            </label>
            <StudioButton size="sm" variant="primary" onClick={addProject}><Plus className="h-3.5 w-3.5" /> Add Project</StudioButton>
          </div>
          <div className="grid gap-3">
            {cms.projects.map((p) => (
              <div key={String(p.id)} className="glass-panel flex items-center justify-between rounded-2xl p-4 text-xs">
                <div>
                  <p className="font-semibold text-white">{String(p.title)} {p.isDemo ? '(Demo)' : ''}</p>
                  <p className="text-slate-400">{String(p.category)} · {String(p.demoUrl)}</p>
                </div>
                <button type="button" onClick={() => setConfirmDel({ url: `/api/admin/cms/projects/${p.id}`, label: String(p.title) })} className="text-rose-300 hover:text-rose-200"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'faqs' && (
        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">Add FAQ</h2>
            <input className={inputCls} value={faqCat} onChange={(e) => setFaqCat(e.target.value)} placeholder="Category" />
            <input className={inputCls} value={faqQ} onChange={(e) => setFaqQ(e.target.value)} placeholder="Question" />
            <textarea rows={3} className={inputCls} value={faqA} onChange={(e) => setFaqA(e.target.value)} placeholder="Answer" />
            <StudioButton size="sm" variant="primary" onClick={addFaq}><Plus className="h-3.5 w-3.5" /> Publish FAQ</StudioButton>
          </div>
          <div className="space-y-2">
            {cms.faqs.map((f) => (
              <div key={String(f.id)} className="glass-panel flex items-start justify-between gap-4 rounded-2xl p-4 text-xs">
                <div><p className="font-semibold text-white">{String(f.question)}</p><p className="mt-1 text-slate-400">{String(f.answer)}</p></div>
                <button type="button" onClick={() => setConfirmDel({ url: `/api/admin/cms/faqs/${f.id}`, label: String(f.question) })} className="text-rose-300"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'testimonials' && (
        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">Add Verified Testimonial</h2>
            <p className="text-xs text-slate-400">Only add genuine feedback from real delivered clients.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className={inputCls} value={tName} onChange={(e) => setTName(e.target.value)} placeholder="Client Name" />
              <input className={inputCls} value={tRole} onChange={(e) => setTRole(e.target.value)} placeholder="Role / Profession" />
            </div>
            <textarea rows={3} className={inputCls} value={tQuote} onChange={(e) => setTQuote(e.target.value)} placeholder="Verified client quote" />
            <StudioButton size="sm" variant="primary" onClick={addTestimonial}><Plus className="h-3.5 w-3.5" /> Publish Testimonial</StudioButton>
          </div>
          {cms.testimonials.length === 0 ? (
            <p className="text-xs text-slate-400">No testimonials published yet (section hidden on public site).</p>
          ) : (
            cms.testimonials.map((t) => (
              <div key={String(t.id)} className="glass-panel flex items-center justify-between rounded-2xl p-4 text-xs">
                <div><p className="font-semibold text-white">{String(t.authorName)} · {String(t.authorRole)}</p><p className="mt-1 text-slate-400">&ldquo;{String(t.quote)}&rdquo;</p></div>
                <button type="button" onClick={() => setConfirmDel({ url: `/api/admin/cms/testimonials/${t.id}`, label: String(t.authorName) })} className="text-rose-300"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'media' && (
        <div className="space-y-5">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-violet-500">
            <Upload className="h-4 w-4" /> Upload Public Media (PNG/JPG/WebP/MP4/WebM)
            <input type="file" accept=".png,.jpg,.jpeg,.webp,.mp4,.webm" className="sr-only" onChange={uploadMedia} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cms.media.map((m) => (
              <div key={String(m.id)} className="glass-panel overflow-hidden rounded-2xl p-3 text-xs space-y-2">
                {String(m.mimeType).startsWith('image/') && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={String(m.url)} alt={String(m.altText || m.title)} className="h-32 w-full rounded-xl object-cover" />
                )}
                <p className="truncate font-medium text-white">{String(m.title)}</p>
                <div className="flex items-center justify-between">
                  <code className="truncate text-[10px] text-violet-300">{String(m.url)}</code>
                  <button type="button" onClick={() => setConfirmDel({ url: `/api/admin/cms/media/${m.id}`, label: String(m.title) })} className="text-rose-300"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="space-y-3">
          {cms.enquiries.length === 0 ? (
            <p className="text-xs text-slate-400">No contact enquiries yet.</p>
          ) : (
            cms.enquiries.map((e) => (
              <div key={String(e.id)} className="glass-panel rounded-2xl p-5 text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-white">{String(e.subject)} — {String(e.name)} ({String(e.email)})</p>
                  <span className="font-mono text-[10px] uppercase text-violet-300">{String(e.status)}</span>
                </div>
                <p className="text-slate-300">{String(e.message)}</p>
              </div>
            ))
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDel)}
        title="Confirm Permanent Delete"
        description={`Are you sure you want to permanently remove "${confirmDel?.label}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onCancel={() => setConfirmDel(null)}
        onConfirm={runDelete}
      />
    </div>
  );
}

function PackageQuickEditor({
  pkg,
  onSave,
}: {
  pkg: Record<string, unknown>;
  onSave: (pkg: Record<string, unknown>, rupees: string, isActive: boolean) => Promise<void>;
}) {
  const [price, setPrice] = useState(
    pkg.pricePaise !== null && pkg.pricePaise !== undefined ? String(Number(pkg.pricePaise) / 100) : ''
  );
  const [active, setActive] = useState(Boolean(pkg.isActive));

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-white">{String(pkg.name)}</h3>
        <span className="font-mono text-violet-300">
          {pkg.isCustomQuote ? 'Custom Quote' : formatINR(Number(pkg.pricePaise || 0))}
        </span>
      </div>
      {!pkg.isCustomQuote && (
        <label className="block space-y-1">
          <span className="text-slate-400">Price (INR)</span>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#070912] px-3 py-2 text-white" />
        </label>
      )}
      <label className="flex items-center gap-2 text-slate-300">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
        Visible on public website
      </label>
      <StudioButton size="sm" variant="secondary" onClick={() => onSave(pkg, price, active)}>
        Save Package
      </StudioButton>
    </div>
  );
}
