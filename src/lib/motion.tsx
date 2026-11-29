import { motion, useReducedMotion, type Variants } from 'motion/react';
import type { ReactNode } from 'react';

/* ── Motion tokens (from the motion spec) ─────────────────────────────────
   One curve and a small set of durations, so the whole site feels like one hand made it. */

/** Soft ease-out, used everywhere. Mirrored in CSS as `ease-soft`. */
export const ease = [0.22, 1, 0.36, 1] as const;
export const dur = { fast: 0.3, base: 0.5, slow: 0.7 } as const;
export const stagger = 0.06;
/** Entrance distance in px. */
export const rise = 16;

/** @deprecated alias kept for the case-study components. */
export const EASE = ease;
/** ease-out-expo, used by the case-study pages. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: rise },
  show: { opacity: 1, y: 0, transition: { duration: dur.slow, ease } },
};

/** Section reveal: fades and lifts once, the first time it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  y = rise,
  className,
  as = 'div',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'p' | 'span' | 'h2' | 'h3' | 'section' | 'li';
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: dur.slow, ease, delay }}
    >
      {children}
    </Tag>
  );
}

/** Staggers direct `motion` children that use the `fadeUp` variants. */
export function Stagger({
  children,
  className,
  stagger: gap = stagger,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-10% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }}
    >
      {children}
    </motion.div>
  );
}
