import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { ResetPasswordForm } from '@/components/auth/AuthForms';

export const metadata: Metadata = { title: 'Reset Password' };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <PublicShell>
      <section className="flex min-h-[70vh] items-center justify-center px-4 py-16">
        <ResetPasswordForm token={token || ''} />
      </section>
    </PublicShell>
  );
}
