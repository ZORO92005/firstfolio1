import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { RegisterForm } from '@/components/auth/AuthForms';

export const metadata: Metadata = { title: 'Customer Registration' };

export default function RegisterPage() {
  return (
    <PublicShell>
      <section className="flex min-h-[70vh] items-center justify-center px-4 py-16">
        <RegisterForm />
      </section>
    </PublicShell>
  );
}
