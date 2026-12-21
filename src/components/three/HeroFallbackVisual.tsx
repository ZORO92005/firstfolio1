'use client';

import { motion } from 'framer-motion';
import { Code2, Palette, Box } from 'lucide-react';

/**
 * Graceful non-WebGL / reduced-motion architectural 3D perspective fallback.
 * Preserves the exact visual identity of floating portfolio cards with depth
 * and electric lighting when WebGL is disabled or unavailable.
 */
export function HeroFallbackVisual() {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden [perspective:1200px]"
      aria-hidden="true"
    >
      {/* Ambient aurora orbs */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/20 blur-[110px]" />
      <div className="pointer-events-none absolute right-[12%] top-[28%] h-56 w-56 rounded-full bg-sky-500/18 blur-[90px]" />

      {/* Orbital wireframe ring */}
      <div className="pointer-events-none absolute h-[380px] w-[380px] rounded-full border border-violet-400/20 [transform:rotateX(68deg)_rotateZ(12deg)] sm:h-[460px] sm:w-[460px]" />
      <div className="pointer-events-none absolute h-[290px] w-[290px] rounded-full border border-sky-400/20 [transform:rotateX(72deg)_rotateZ(-20deg)] sm:h-[360px] sm:w-[360px]" />

      {/* Floating Portfolio Card 1 */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="glass-panel absolute -left-2 top-16 w-48 rounded-2xl border-violet-400/30 p-3.5 shadow-2xl [transform:rotateY(18deg)_rotateX(8deg)_rotateZ(-6deg)] sm:left-6 sm:w-56"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
            <Code2 className="h-3.5 w-3.5" />
          </span>
          <span className="font-mono text-[9px] uppercase tracking-wider text-violet-300">2D Demo</span>
        </div>
        <div className="mt-3 h-2 w-3/4 rounded-full bg-white/75" />
        <div className="mt-1.5 h-1.5 w-1/2 rounded-full bg-slate-500/60" />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="h-12 rounded-lg border border-white/10 bg-violet-500/10" />
          <div className="h-12 rounded-lg border border-white/10 bg-sky-500/10" />
        </div>
      </motion.div>

      {/* Center Core Prism Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.1 }}
        className="glass-panel metallic-border relative z-10 w-60 rounded-3xl p-5 shadow-[0_32px_80px_-20px_rgba(124,58,237,0.45)] sm:w-64"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-sky-500 text-white">
            <Box className="h-4 w-4" />
          </span>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-300">
            3D Identity
          </span>
        </div>
        <p className="mt-4 font-display text-lg font-semibold text-white">Interactive Folio</p>
        <p className="mt-1 text-xs text-slate-400">Custom-built spatial storytelling crafted for your career.</p>
        <div className="mt-4 space-y-2">
          <div className="h-2 rounded-full bg-gradient-to-r from-violet-400 to-sky-400 opacity-80" />
          <div className="h-2 w-4/5 rounded-full bg-white/15" />
          <div className="h-2 w-2/3 rounded-full bg-white/10" />
        </div>
      </motion.div>

      {/* Floating Portfolio Card 3 */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="glass-panel absolute -right-2 bottom-16 w-48 rounded-2xl border-sky-400/30 p-3.5 shadow-2xl [transform:rotateY(-18deg)_rotateX(8deg)_rotateZ(5deg)] sm:right-6 sm:w-56"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
            <Palette className="h-3.5 w-3.5" />
          </span>
          <span className="font-mono text-[9px] uppercase tracking-wider text-sky-300">Motion</span>
        </div>
        <div className="mt-3 h-2 w-2/3 rounded-full bg-white/75" />
        <div className="mt-1.5 h-1.5 w-1/2 rounded-full bg-slate-500/60" />
        <div className="mt-4 h-12 rounded-lg border border-white/10 bg-gradient-to-r from-violet-500/15 via-fuchsia-500/15 to-sky-500/15" />
      </motion.div>
    </div>
  );
}
