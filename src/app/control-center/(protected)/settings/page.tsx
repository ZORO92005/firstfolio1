'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { StudioButton } from '@/components/animations/MotionPrimitives';
import { DashboardSkeleton } from '@/components/loaders/Skeletons';

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [form, setForm] = useState({
    brandName: 'FirstFolio',
    tagline: 'Your Identity. Your Portfolio. Your Future.',
    logoUrl: '',
    announcementEnabled: true,
    announcementText: '',
    announcementLink: '/pricing#launch-offer',
    contactEmail: '',
    contactPhone: '',
    whatsappNumber: '',
    address: '',
    seoTitle: '',
    seoDescription: '',
    maintenanceMode: false,
    maintenanceMessage: '',
    socialInstagram: '',
    socialLinkedIn: '',
    socialGitHub: '',
  });

  useEffect(() => {
    fetch('/api/admin/cms', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => {
        if (json.settings) {
          const s = json.settings;
          const socials = (s.socialLinks || {}) as Record<string, string>;
          setForm({
            brandName: s.brandName || 'FirstFolio',
            tagline: s.tagline || '',
            logoUrl: s.logoUrl || '',
            announcementEnabled: Boolean(s.announcementEnabled),
            announcementText: s.announcementText || '',
            announcementLink: s.announcementLink || '/pricing#launch-offer',
            contactEmail: s.contactEmail || '',
            contactPhone: s.contactPhone || '',
            whatsappNumber: s.whatsappNumber || '',
            address: s.address || '',
            seoTitle: s.seoTitle || '',
            seoDescription: s.seoDescription || '',
            maintenanceMode: Boolean(s.maintenanceMode),
            maintenanceMessage: s.maintenanceMessage || '',
            socialInstagram: socials.instagram || '',
            socialLinkedIn: socials.linkedin || '',
            socialGitHub: socials.github || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const socialLinks: Record<string, string> = {};
      if (form.socialInstagram) socialLinks.instagram = form.socialInstagram;
      if (form.socialLinkedIn) socialLinks.linkedin = form.socialLinkedIn;
      if (form.socialGitHub) socialLinks.github = form.socialGitHub;

      const res = await fetch('/api/admin/cms/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: form.brandName,
          tagline: form.tagline,
          logoUrl: form.logoUrl || null,
          announcementEnabled: form.announcementEnabled,
          announcementText: form.announcementText,
          announcementLink: form.announcementLink,
          contactEmail: form.contactEmail,
          contactPhone: form.contactPhone || null,
          whatsappNumber: form.whatsappNumber || null,
          address: form.address || null,
          socialLinks,
          seoTitle: form.seoTitle,
          seoDescription: form.seoDescription,
          maintenanceMode: form.maintenanceMode,
          maintenanceMessage: form.maintenanceMessage || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) setNotice({ type: 'err', text: json.error || 'Failed to update settings.' });
      else setNotice({ type: 'ok', text: 'Global website settings saved.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardSkeleton />;
  const inputCls = 'w-full rounded-xl border border-white/10 bg-[#070912] px-3 py-2 text-xs text-white focus:border-violet-400/60 focus:outline-none';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Website Settings</h1>
        <p className="mt-1 text-xs text-slate-400">
          Configure brand identity, announcement bar, contact channels, SEO metadata, and maintenance mode. Secret API keys live exclusively in server environment variables.
        </p>
      </div>

      {notice && (
        <div className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${notice.type === 'ok' ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200' : 'border-rose-500/35 bg-rose-500/10 text-rose-200'}`}>
          {notice.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {notice.text}
        </div>
      )}

      <form onSubmit={save} className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1"><span className="text-xs text-slate-400">Brand Name</span><input className={inputCls} value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">Tagline</span><input className={inputCls} value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">Contact Email</span><input type="email" className={inputCls} value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">WhatsApp Number</span><input className={inputCls} value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">Phone Number</span><input className={inputCls} value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs text-slate-400">Custom Logo URL (from Media Library)</span><input className={inputCls} value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} /></label>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-4">
          <label className="flex items-center gap-2 text-xs text-slate-200">
            <input type="checkbox" checked={form.announcementEnabled} onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })} />
            Show top Announcement Bar
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <input className={inputCls} value={form.announcementText} onChange={(e) => setForm({ ...form, announcementText: e.target.value })} placeholder="Announcement bar text" />
            <input className={inputCls} value={form.announcementLink} onChange={(e) => setForm({ ...form, announcementLink: e.target.value })} placeholder="/pricing#launch-offer" />
          </div>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-4">
          <label className="block space-y-1"><span className="text-xs text-slate-400">SEO Title</span><input className={inputCls} value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} /></label>
          <label className="block space-y-1"><span className="text-xs text-slate-400">SEO Description</span><textarea rows={2} className={inputCls} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} /></label>
        </div>

        <div className="grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
          <input className={inputCls} value={form.socialInstagram} onChange={(e) => setForm({ ...form, socialInstagram: e.target.value })} placeholder="Instagram URL" />
          <input className={inputCls} value={form.socialLinkedIn} onChange={(e) => setForm({ ...form, socialLinkedIn: e.target.value })} placeholder="LinkedIn URL" />
          <input className={inputCls} value={form.socialGitHub} onChange={(e) => setForm({ ...form, socialGitHub: e.target.value })} placeholder="GitHub URL" />
        </div>

        <div className="space-y-3 border-t border-white/10 pt-4">
          <label className="flex items-center gap-2 text-xs text-amber-200">
            <input type="checkbox" checked={form.maintenanceMode} onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })} />
            Enable Maintenance Mode (public visitors see maintenance screen; admins retain access)
          </label>
          <input className={inputCls} value={form.maintenanceMessage} onChange={(e) => setForm({ ...form, maintenanceMessage: e.target.value })} placeholder="Maintenance message..." />
        </div>

        <StudioButton type="submit" variant="primary" size="md" loading={saving}>
          <Save className="h-4 w-4" /> Save Settings
        </StudioButton>
      </form>
    </div>
  );
}
