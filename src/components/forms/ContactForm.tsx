'use client';

import { useState } from 'react';
import { CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { StudioButton } from '@/components/animations/MotionPrimitives';

export function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to submit enquiry. Please check your entries.');
      } else {
        setSuccess(data.message || 'Enquiry received! Our team will respond shortly.');
        setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      }
    } catch {
      setError('Network error while sending message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
      <h2 className="font-display text-2xl font-bold text-white">Send a Message</h2>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-sm text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-sm text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">Full Name *</span>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
            className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">Email Address *</span>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">Phone / WhatsApp</span>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 ..."
            className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">Subject *</span>
          <input
            type="text"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Launch offer, custom 3D, question..."
            className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
          />
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-slate-300">Message *</span>
        <textarea
          required
          rows={5}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Tell us about your portfolio goals or question..."
          className="w-full resize-y rounded-xl border border-white/10 bg-[#070912] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
        />
      </label>

      <StudioButton type="submit" variant="primary" size="md" loading={submitting}>
        <Send className="h-4 w-4" />
        Send Enquiry
      </StudioButton>
    </form>
  );
}
