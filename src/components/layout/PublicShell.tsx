import { getPublicSettings } from '@/services/cms';
import { getSession } from '@/lib/auth';
import { AnnouncementBar, Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const [settings, session] = await Promise.all([getPublicSettings(), getSession()]);

  if (settings.maintenanceMode && !session?.user.isSuperAdmin && session?.user.role !== 'ADMIN') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#04040a] px-6 text-center">
        <div className="glass-panel max-w-lg rounded-3xl p-10">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-violet-300">
            Scheduled Maintenance
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold text-white">
            We&apos;ll Be Right Back
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            {settings.maintenanceMessage ||
              `${settings.brandName} is currently undergoing scheduled upgrades. Please check back shortly.`}
          </p>
          <p className="mt-6 text-xs text-slate-500">
            Need urgent help? Contact{' '}
            <a href={`mailto:${settings.contactEmail}`} className="text-violet-300 underline">
              {settings.contactEmail}
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col">
      <AnnouncementBar
        enabled={settings.announcementEnabled}
        text={settings.announcementText}
        href={settings.announcementLink}
      />
      <Navbar logoUrl={settings.logoUrl} isAuthenticated={Boolean(session)} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
