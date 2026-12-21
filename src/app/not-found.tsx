import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';

export default function NotFound() {
  return (
    <PublicShell>
      <section className="flex min-h-[65vh] flex-col items-center justify-center px-4 py-20 text-center">
        <div className="relative">
          <p className="font-display text-[110px] font-bold leading-none text-gradient-studio opacity-90 sm:text-[150px]">
            404
          </p>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(124,58,237,0.3),transparent_65%)] blur-2xl" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
          This Page Drifted Out of Orbit
        </h1>
        <p className="mt-3 max-w-md text-sm text-slate-400">
          The route you requested does not exist or may have moved. Head back to FirstFolio to
          explore our services or start your portfolio brief.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            href="/work"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            <Compass className="h-4 w-4" />
            Explore Our Work
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
