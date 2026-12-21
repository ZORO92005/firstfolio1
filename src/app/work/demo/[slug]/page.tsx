import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Code2, Palette, Box, ExternalLink, Terminal, Layers } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { StudioButton, TiltCard } from '@/components/animations/MotionPrimitives';
import { StudioBadge } from '@/components/ui/Primitives';
import { InteractiveOrbScene } from '@/components/three/InteractiveOrbScene';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const titles: Record<string, string> = {
    developer: 'Developer Portfolio Demo',
    designer: 'Designer Portfolio Demo',
    '3d-studio': 'Interactive 3D Portfolio Demo',
  };
  return { title: titles[slug] || 'Portfolio Demo' };
}

export default async function WorkDemoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!['developer', 'designer', '3d-studio'].includes(slug)) {
    notFound();
  }

  return (
    <PublicShell>
      {/* Clear Demonstration Disclaimer Banner */}
      <div className="border-b border-amber-400/20 bg-amber-500/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs text-amber-200 sm:px-6 lg:px-8">
          <span className="font-mono uppercase tracking-[0.14em]">
            Demonstration Project · Original FirstFolio Concept
          </span>
          <div className="flex items-center gap-4">
            <Link href="/work" className="inline-flex items-center gap-1 font-medium hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Showcase
            </Link>
            <Link href="/order" className="font-semibold text-white underline underline-offset-4">
              Order Similar Portfolio
            </Link>
          </div>
        </div>
      </div>

      {slug === 'developer' && (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="glass-panel rounded-3xl p-8 sm:p-12">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-8">
              <div>
                <StudioBadge tone="blue">
                  <Code2 className="h-3.5 w-3.5" /> 2D Developer Concept
                </StudioBadge>
                <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-5xl">
                  Arjun Menon
                </h1>
                <p className="mt-2 font-mono text-sm text-sky-300">
                  Backend &amp; Distributed Systems Engineer (Fictional Demo Persona)
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#070913] px-5 py-3 font-mono text-xs text-slate-300">
                <p className="text-emerald-400">● Open to engineering roles</p>
                <p className="mt-1 text-slate-400">Go · Rust · PostgreSQL · TypeScript</p>
              </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {[
                {
                  title: 'RaftKV — Distributed Key-Value Store',
                  stack: 'Go · gRPC · WAL Storage',
                  desc: 'Concept architecture breakdown illustrating how FirstFolio showcases low-level engineering projects with clean metrics, design tradeoffs, and repository links.',
                },
                {
                  title: 'PulseTrace — OpenTelemetry Ingestion API',
                  stack: 'Rust · ClickHouse · Kafka',
                  desc: 'High-throughput telemetry showcase panel highlighting latency percentiles, ingestion throughput, and system diagrams tailored for technical recruiters.',
                },
              ].map((proj) => (
                <TiltCard key={proj.title} className="p-6" maxTilt={4}>
                  <div className="flex items-center justify-between">
                    <Terminal className="h-5 w-5 text-sky-300" />
                    <ExternalLink className="h-4 w-4 text-slate-500" />
                  </div>
                  <h2 className="mt-4 font-display text-xl font-bold text-white">{proj.title}</h2>
                  <p className="mt-1 font-mono text-xs text-violet-300">{proj.stack}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{proj.desc}</p>
                </TiltCard>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
              <p className="text-xs text-slate-400">
                Included in Starter Folio (₹1,499) &amp; Launch Offer 2D scope (₹299).
              </p>
              <StudioButton href="/order?package=starter-folio" variant="primary" size="md">
                Build My Developer Portfolio
                <ArrowRight className="h-4 w-4" />
              </StudioButton>
            </div>
          </div>
        </section>
      )}

      {slug === 'designer' && (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-fuchsia-400/25 bg-gradient-to-br from-[#170f2e] via-[#0b0d1b] to-[#0b182a] p-8 sm:p-12">
            <StudioBadge tone="violet">
              <Palette className="h-3.5 w-3.5" /> Animated Designer Concept
            </StudioBadge>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
              Mira Kapoor <span className="text-gradient-electric">Designs Calm Interfaces.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base text-slate-300">
              Product &amp; Motion Designer (Fictional Demo Persona). This layout illustrates how
              FirstFolio combines editorial grids, kinetic color accents, and fluid card motion.
            </p>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                { label: '01 · Design System', title: 'Lumen UI Tokens', tone: 'from-fuchsia-500/25 to-violet-500/15' },
                { label: '02 · Mobile App', title: 'Orbit Finance Concept', tone: 'from-violet-500/25 to-indigo-500/15' },
                { label: '03 · Motion Study', title: 'Kinetic Typography Lab', tone: 'from-sky-500/25 to-violet-500/15' },
              ].map((tile) => (
                <TiltCard key={tile.title} className="p-6" maxTilt={6}>
                  <div className={`h-36 rounded-xl border border-white/10 bg-gradient-to-br ${tile.tone} p-4 flex flex-col justify-between`}>
                    <Layers className="h-5 w-5 text-white/80" />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-white/75">
                      {tile.label}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-lg font-bold text-white">{tile.title}</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Case-study framing, interactive motion previews, and responsive galleries.
                  </p>
                </TiltCard>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
              <p className="text-xs text-slate-300">
                Built on FirstFolio Pro Folio tier (₹3,499) with full GSAP motion choreography.
              </p>
              <StudioButton href="/order?package=pro-folio" variant="primary" size="md">
                Build My Animated Portfolio
                <ArrowRight className="h-4 w-4" />
              </StudioButton>
            </div>
          </div>
        </section>
      )}

      {slug === '3d-studio' && (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="glass-panel metallic-border overflow-hidden rounded-3xl p-8 sm:p-12">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <StudioBadge tone="blue">
                  <Box className="h-3.5 w-3.5" /> Interactive 3D Concept
                </StudioBadge>
                <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
                  NeoStudio — Spatial Digital Identity.
                </h1>
                <p className="mt-4 text-base leading-relaxed text-slate-300">
                  Drag the live WebGL sculpture to experience smooth orbit controls, physical
                  clearcoat materials, procedural studio reflections, and responsive rendering — all
                  without heavy external asset downloads.
                </p>
                <ul className="mt-6 space-y-2 text-sm text-slate-300">
                  <li>• Real-time Three.js &amp; React Three Fiber canvas</li>
                  <li>• Adaptive DPR scaling for phones and laptops</li>
                  <li>• Pauses automatically when scrolled offscreen</li>
                  <li>• Graceful reduced-motion &amp; no-WebGL fallback</li>
                </ul>
                <div className="mt-8">
                  <StudioButton href="/order?package=3d-experience" variant="primary" size="lg">
                    Build My 3D Portfolio
                    <ArrowRight className="h-4 w-4" />
                  </StudioButton>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-white/10 bg-[#050610] p-4">
                  <InteractiveOrbScene accentColor="#38bdf8" className="h-[380px] w-full" />
                  <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-sky-300/80">
                    Click &amp; drag to rotate 3D artifact
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </PublicShell>
  );
}
