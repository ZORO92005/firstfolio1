'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, ArrowRight, Lock } from 'lucide-react';
import { StudioButton } from '@/components/animations/MotionPrimitives';
import { FirstFolioLogo } from '@/components/brand/FirstFolioLogo';

export function LoginForm({
  redirectTo = '/dashboard',
  isAdminMode = false,
}: {
  redirectTo?: string;
  isAdminMode?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to sign in.');
      } else {
        const target =
          isAdminMode && (data.user.role === 'ADMIN' || data.user.role === 'SUPER_ADMIN')
            ? '/control-center'
            : redirectTo;
        router.push(target);
        router.refresh();
      }
    } catch {
      setError('Network error while signing in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel metallic-border w-full max-w-md rounded-3xl p-8">
      <div className="flex flex-col items-center text-center">
        <FirstFolioLogo size="md" showWordmark={!isAdminMode} />
        <h1 className="mt-5 font-display text-2xl font-bold text-white">
          {isAdminMode ? 'Studio Control Center' : 'Welcome Back'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          {isAdminMode
            ? 'Restricted administrator authentication.'
            : 'Sign in to track your portfolio, quotations, previews, and invoices.'}
        </p>
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">Email Address</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
            placeholder="you@example.com"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">Password</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
            placeholder="••••••••"
          />
        </label>

        {!isAdminMode && (
          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-xs text-violet-300 hover:text-white">
              Forgot password?
            </Link>
          </div>
        )}

        <StudioButton type="submit" variant="primary" size="md" loading={loading} className="w-full">
          <Lock className="h-4 w-4" />
          {isAdminMode ? 'Sign In to Control Center' : 'Sign In'}
        </StudioButton>
      </form>

      {!isAdminMode && (
        <p className="mt-6 text-center text-xs text-slate-400">
          New to FirstFolio?{' '}
          <Link href="/register" className="font-semibold text-violet-300 hover:text-white">
            Create an account
          </Link>
        </p>
      )}
    </div>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setError('Network error during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel metallic-border w-full max-w-md rounded-3xl p-8">
      <div className="flex flex-col items-center text-center">
        <FirstFolioLogo size="md" />
        <h1 className="mt-5 font-display text-2xl font-bold text-white">Create Your Account</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Manage your orders, quotations, previews, payments, and source code downloads securely.
        </p>
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">Full Name</span>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
            placeholder="Your full name"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">Email Address</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
            placeholder="you@example.com"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">Phone Number (optional)</span>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
            placeholder="+91 ..."
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">Password (min 8 chars, letters + numbers)</span>
          <input
            type="password"
            required
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
            placeholder="Create a strong password"
          />
        </label>

        <StudioButton type="submit" variant="primary" size="md" loading={loading} className="w-full">
          Create Customer Account
          <ArrowRight className="h-4 w-4" />
        </StudioButton>
      </form>

      <p className="mt-6 text-center text-xs text-slate-400">
        Already registered?{' '}
        <Link href="/login" className="font-semibold text-violet-300 hover:text-white">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) setErr(data.error || 'Unable to process request.');
      else setMsg(data.message);
    } catch {
      setErr('Network error. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel w-full max-w-md rounded-3xl p-8">
      <h1 className="font-display text-2xl font-bold text-white">Reset Password</h1>
      <p className="mt-2 text-sm text-slate-400">
        Enter the email linked to your FirstFolio account to receive a reset link.
      </p>
      {err && (
        <p className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">{err}</p>
      )}
      {msg && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}
      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
        />
        <StudioButton type="submit" variant="primary" size="md" loading={loading} className="w-full">
          Send Reset Link
        </StudioButton>
      </form>
      <p className="mt-5 text-center text-xs text-slate-400">
        <Link href="/login" className="text-violet-300 hover:text-white">Back to login</Link>
      </p>
    </div>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) setErr(data.error || 'Could not reset password.');
      else {
        setMsg(data.message);
        setTimeout(() => router.push('/login'), 1500);
      }
    } catch {
      setErr('Network error. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel w-full max-w-md rounded-3xl p-8">
      <h1 className="font-display text-2xl font-bold text-white">Choose a New Password</h1>
      {err && <p className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">{err}</p>}
      {msg && <p className="mt-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">{msg}</p>}
      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New password (min 8 chars + number)"
          className="w-full rounded-xl border border-white/10 bg-[#070912] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400/60 focus:outline-none"
        />
        <StudioButton type="submit" variant="primary" size="md" loading={loading} className="w-full">
          Update Password
        </StudioButton>
      </form>
    </div>
  );
}
