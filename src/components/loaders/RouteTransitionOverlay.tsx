'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Subtle top progress bar & brief cinematic veil on route changes.
 * Does NOT hijack browser back/forward history or lock scrolling.
 */
export function RouteTransitionOverlay() {
  const pathname = usePathname();
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    setTransitioning(true);
    const id = window.setTimeout(() => setTransitioning(false), 320);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return (
    <AnimatePresence>
      {transitioning && (
        <motion.div
          key={`route-bar-${pathname}`}
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed left-0 right-0 top-0 z-[95] h-[2px] origin-left bg-gradient-to-r from-violet-500 via-fuchsia-400 to-sky-400 shadow-[0_0_12px_rgba(139,92,246,0.8)]"
          aria-hidden="true"
        />
      )}
    </AnimatePresence>
  );
}
