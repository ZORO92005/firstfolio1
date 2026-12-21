import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { ForgotPasswordForm } from '@/components/auth/AuthForms';

export const metadata: Metadata = { title: 'Forgot Password' };

export default function ForgotPasswordPage() {
  return (
    <PublicShell>
      <section className="flex min-h-[70vh] items-center justify-center px-4 py-16">
        <ForgotPasswordForm />
      </section>
    </PublicShell>
  );
}
