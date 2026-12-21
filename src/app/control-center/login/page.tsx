import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/AuthForms';

export const metadata: Metadata = {
  title: 'Control Center Sign In',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#04040a] px-4 py-16">
      <LoginForm redirectTo="/control-center" isAdminMode />
    </main>
  );
}
