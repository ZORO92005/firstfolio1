'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';

interface FirstFolioLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
  scrollReactive?: boolean;
  logoUrl?: string | null;
}

const SIZES = {
  sm: { box: 'h-8 w-8', text: 'text-base', sub: 'text-[9px]' },
  md: { box: 'h-10 w-10', text: 'text-lg', sub: 'text-[10px]' },
  lg: { box: 'h-14 w-14', text: 'text-2xl', sub: 'text-[11px]' },
};

export function FirstFolioLogo({
  size = 'md',
  showWordmark = true,
  className,
  scrollReactive = false,
  logoUrl,
}: FirstFolioLogoProps) {
  const { scrollYProgress } = useScroll();
  const rotateY = useTransform(scrollYProgress, [0, 0.3], [0, scrollReactive ? 28 : 0]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.25], [0.35, scrollReactive ? 0.85 : 0.35]);

  const dim = SIZES[size];

  return (
    <motion.span
      initial={{ opacity: 0, rotateX: -22, y: -6 }}
      animate={{ opacity: 1, rotateX: 0, y: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.04 }}
      className={cn('group inline-flex items-center gap-3 select-none [perspective:600px]', className)}
    >
      <motion.span
        style={scrollReactive ? { rotateY } : undefined}
        whileHover={{ rotateY: 16, rotateX: -8 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18 }}
        className={cn(
          'relative flex items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-[#16182c] via-[#0e1020] to-[#080912] shadow-lg shadow-violet-950/50 [transform-style:preserve-3d]',
          dim.box
        )}
      >
        {/* Ambient specular glow */}
        <motion.span
          style={{ opacity: glowOpacity }}
          className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-tr from-violet-600/45 via-fuchsia-500/20 to-sky-500/45 blur-md transition-opacity duration-300 group-hover:opacity-95"
        />
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoUrl}
            alt="FirstFolio"
            className="relative z-10 h-full w-full rounded-xl object-contain p-1"
          />
        ) : (
          <svg
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 h-[76%] w-[76%]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ff-grad-a" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E9D5FF" />
                <stop offset="45%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
              <linearGradient id="ff-grad-b" x1="40" y1="10" x2="10" y2="40" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
            {/* Outer faceted folio frame */}
            <path
              d="M9 12L24 4L39 12V36L24 44L9 36V12Z"
              stroke="url(#ff-grad-a)"
              strokeWidth="1.75"
              fill="rgba(124,58,237,0.12)"
            />
            {/* Architectural 3D ribbon F monogram */}
            <path
              d="M17 15.5L32.5 11.5L32.5 17.2L22.6 19.8V24.6L30.8 22.4V27.6L22.6 29.8V37.2L17 34.4V15.5Z"
              fill="url(#ff-grad-a)"
            />
            {/* Subtle specular blade */}
            <path
              d="M22.6 19.8L32.5 17.2L28 21.8L22.6 23.2V19.8Z"
              fill="url(#ff-grad-b)"
              opacity="0.7"
            />
          </svg>
        )}
      </motion.span>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display font-bold tracking-tight text-white',
              dim.text
            )}
          >
            First<span className="text-gradient-electric">Folio</span>
          </span>
          {size !== 'sm' && (
            <span
              className={cn(
                'mt-0.5 font-mono uppercase tracking-[0.22em] text-slate-400',
                dim.sub
              )}
            >
              3D Web Studio
            </span>
          )}
        </span>
      )}
    </motion.span>
  );
}
