'use client';

import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/* Animated Heading — word-by-word masked 3D reveal, settles cleanly static   */
/* -------------------------------------------------------------------------- */

export function AnimatedHeading({
  children,
  as = 'h2',
  className,
  delay = 0,
  immediate = false,
}: {
  children: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
  immediate?: boolean;
}) {
  const words = children.split(' ');
  const Tag = motion[as];

  return (
    <Tag
      className={cn('font-display [perspective:900px]', className)}
      initial="hidden"
      {...(immediate
        ? { animate: 'visible' }
        : { whileInView: 'visible', viewport: { once: true, amount: 'some' } })}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.045,
            delayChildren: delay,
          },
        },
      }}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden pb-[0.06em] pr-[0.26em] align-bottom">
          <motion.span
            className="inline-block origin-bottom"
            variants={{
              hidden: { y: '105%', rotateX: -38, opacity: 0 },
              visible: {
                y: '0%',
                rotateX: 0,
                opacity: 1,
                transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
              },
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/* Scroll Reveal — subtle depth entrance for paragraphs, sections, images     */
/* -------------------------------------------------------------------------- */

export function ScrollReveal({
  children,
  className,
  delay = 0,
  y = 22,
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  immediate?: boolean;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0 } }
        : { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 'some' } })}
      transition={{ duration: 0.45, delay: Math.min(delay, 0.16), ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* TiltCard — Interactive 3D tilt + spotlight glow on desktop pointer hover   */
/* -------------------------------------------------------------------------- */

export function TiltCard({
  children,
  className,
  glowColor = 'rgba(139, 92, 246, 0.22)',
  maxTilt = 7,
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const [hovered, setHovered] = useState(false);

  const smoothX = useSpring(mx, { stiffness: 260, damping: 24 });
  const smoothY = useSpring(my, { stiffness: 260, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const spotX = useTransform(smoothX, (v) => `${v * 100}%`);
  const spotY = useTransform(smoothY, (v) => `${v * 100}%`);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    setHovered(false);
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') setHovered(true);
      }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      className={cn(
        'glass-panel glass-panel-hover relative overflow-hidden rounded-2xl [perspective:1000px]',
        className
      )}
    >
      {/* Dynamic pointer light */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: useTransform(
            [spotX, spotY],
            ([x, y]) =>
              `radial-gradient(360px circle at ${x} ${y}, ${glowColor}, transparent 65%)`
          ),
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* StudioButton — Magnetic hover, 3D press, ripple effect, loading state      */
/* -------------------------------------------------------------------------- */

interface StudioButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  external?: boolean;
  ariaLabel?: string;
}

export function StudioButton({
  children,
  href,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  external = false,
  ariaLabel,
}: StudioButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const offsetX = useMotionValue(0);
  const offsetY = useMotionValue(0);
  const springX = useSpring(offsetX, { stiffness: 320, damping: 20 });
  const springY = useSpring(offsetY, { stiffness: 320, damping: 20 });
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || disabled || loading || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    offsetX.set(dx * 0.14);
    offsetY.set(dy * 0.18);
  };

  const handlePointerLeave = () => {
    offsetX.set(0);
    offsetY.set(0);
  };

  const triggerRipple = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 700);
  };

  const variantClasses = {
    primary:
      'animated-border-btn bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 text-white border border-violet-300/30 shadow-[0_12px_34px_-12px_rgba(124,58,237,0.75)] hover:shadow-[0_18px_42px_-12px_rgba(99,102,241,0.9)]',
    secondary:
      'bg-white/[0.04] hover:bg-white/[0.09] text-white border border-white/15 hover:border-violet-400/50 backdrop-blur-md',
    ghost:
      'bg-transparent hover:bg-white/[0.06] text-slate-200 border border-transparent hover:border-white/10',
    danger:
      'bg-rose-600/90 hover:bg-rose-500 text-white border border-rose-400/30 shadow-[0_10px_28px_-12px_rgba(225,29,72,0.65)]',
  }[variant];

  const sizeClasses = {
    sm: 'px-4 py-2 text-xs rounded-xl gap-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-7 py-3.5 text-sm sm:text-base rounded-2xl gap-2.5',
  }[size];

  const innerClass = cn(
    'relative inline-flex w-full cursor-pointer items-center justify-center overflow-hidden font-medium tracking-tight transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-55',
    variantClasses,
    sizeClasses,
    className
  );

  const content = (
    <>
      {ripples.map((r) => (
        <span
          key={r.id}
          className="ff-ripple"
          style={{ left: r.x - 12, top: r.y - 12, width: 24, height: 24 }}
        />
      ))}
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="inline-flex"
    >
      {href ? (
        external ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              triggerRipple(e);
              onClick?.(e);
            }}
            className={innerClass}
            aria-label={ariaLabel}
          >
            {content}
          </a>
        ) : (
          <Link
            href={href}
            onClick={(e) => {
              triggerRipple(e);
              onClick?.(e);
            }}
            className={innerClass}
            aria-label={ariaLabel}
          >
            {content}
          </Link>
        )
      ) : (
        <button
          type={type}
          disabled={disabled || loading}
          onClick={(e) => {
            triggerRipple(e);
            onClick?.(e);
          }}
          className={innerClass}
          aria-label={ariaLabel}
        >
          {content}
        </button>
      )}
    </motion.div>
  );
}
