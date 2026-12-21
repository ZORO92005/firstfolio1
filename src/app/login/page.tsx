import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { LoginForm } from '@/components/auth/AuthForms';

export const metadata: Metadata = { title: 'Customer Login' };

export default function LoginPage() {
  return (
    <PublicShell>
      <section className="flex min-h-[70vh] items-center justify-center px-4 py-16">
        <LoginForm redirectTo="/dashboard" />
      </section>
    </PublicShell>
  );
}
