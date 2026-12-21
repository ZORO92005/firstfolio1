'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Initial Website Loader — reflects REAL measurable browser readiness:
 * 1. Hydration mounted (25%)
 * 2. Fonts ready (`document.fonts.ready`, 60%)
 * 3. Document complete (`document.readyState === 'complete'`, 85%)
 * 4. First animation frame committed (100%)
 * Never invents fake waits and never gets stuck permanently.
 */
export function InitialLoader() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(15);

  useEffect(() => {
    // Show only on first load per tab session so internal refreshes stay snappy
    const alreadyShown = sessionStorage.getItem('ff_initial_loaded');
    if (alreadyShown) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      sessionStorage.setItem('ff_initial_loaded', '1');
      return;
    }

    setVisible(true);
    let cancelled = false;
    let current = 25;

    const bump = (target: number) => {
      if (cancelled) return;
      current = Math.max(current, target);
      setProgress(current);
    };

    bump(25);

    const fontsDone =
      document.fonts && document.fonts.ready
        ? document.fonts.ready.then(() => bump(60))
        : Promise.resolve().then(() => bump(60));

    const docDone = new Promise<void>((resolve) => {
      if (document.readyState === 'complete') {
        bump(85);
        resolve();
        return;
      }
      const onLoad = () => {
        bump(85);
        resolve();
      };
      window.addEventListener('load', onLoad, { once: true });
      // Safety ceiling so a slow third-party asset never causes a permanent loader
      window.setTimeout(() => {
        window.removeEventListener('load', onLoad);
        resolve();
      }, 2200);
    });

    Promise.allSettled([fontsDone, docDone]).then(() => {
      if (cancelled) return;
      requestAnimationFrame(() => {
        bump(100);
        sessionStorage.setItem('ff_initial_loaded', '1');
        window.setTimeout(() => {
          if (!cancelled) setVisible(false);
        }, 220);
      });
    });

    // Absolute hard failsafe
    const hardTimeout = window.setTimeout(() => {
      if (!cancelled) {
        sessionStorage.setItem('ff_initial_loaded', '1');
        setVisible(false);
      }
    }, 3200);

    return () => {
      cancelled = true;
      window.clearTimeout(hardTimeout);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="ff-initial-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#04040a]"
          aria-live="polite"
          aria-label="Loading FirstFolio"
        >
          {/* Ambient radial glow */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(124,58,237,0.22),transparent_55%)]" />

          {/* 3D Animated Faceted Wireframe Object */}
          <div className="relative mb-8 flex h-28 w-28 items-center justify-center [perspective:600px]">
            <motion.div
              animate={{ rotateY: 360, rotateX: [16, -16, 16] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
              className="relative h-20 w-20 [transform-style:preserve-3d]"
            >
              <div className="absolute inset-0 rounded-2xl border border-violet-400/50 bg-violet-500/10 shadow-[0_0_32px_rgba(139,92,246,0.35)] [transform:rotateY(0deg)_translateZ(20px)]" />
              <div className="absolute inset-0 rounded-2xl border border-sky-400/45 bg-sky-500/10 [transform:rotateY(90deg)_translateZ(20px)]" />
              <div className="absolute inset-0 rounded-2xl border border-fuchsia-400/35 bg-fuchsia-500/5 [transform:rotateX(90deg)_translateZ(20px)]" />
            </motion.div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-display text-2xl font-bold text-gradient-studio">FF</span>
            </div>
          </div>

          <p className="font-display text-xl font-semibold tracking-tight text-white">
            First<span className="text-gradient-electric">Folio</span>
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.26em] text-slate-400">
            Initializing Studio Experience
          </p>

          {/* Real Progress Track */}
          <div className="mt-7 w-56">
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-sky-400"
                initial={{ width: '15%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-400">
              <span>{progress < 60 ? 'Loading fonts' : progress < 100 ? 'Preparing scene' : 'Ready'}</span>
              <span className="text-violet-300">{progress}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
