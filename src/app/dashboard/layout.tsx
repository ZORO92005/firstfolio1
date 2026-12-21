import { requireCustomerSession } from '@/lib/auth';
import { DashboardTopbar } from '@/components/dashboard/DashboardTopbar';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireCustomerSession();
  return (
    <div className="min-h-screen bg-[#04040a]">
      <DashboardTopbar userName={session.user.name} userEmail={session.user.email} />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
