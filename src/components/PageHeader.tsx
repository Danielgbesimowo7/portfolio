import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { dur, ease, rise } from '../lib/motion';
import { RevealWords } from './landing/RevealWords';
import { container } from './landing/ui';
import { accent } from '../lib/accent';

/** The opening of a standalone page: a way back, an eyebrow, a big title and one line of context. */
export function PageHeader({ eyebrow, title, desc, back = { to: '/play', label: 'Play' } }: { eyebrow: string; title: string; desc: string; back?: { to: string; label: string } }) {
  const reduce = useReducedMotion();
  const enter = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : rise },
    animate: { opacity: 1, y: 0 },
    transition: { duration: dur.slow, ease, delay },
  });
  return (
    <header className={`${container} pb-14 pt-[128px] sm:pb-16 sm:pt-[144px]`}>
      <motion.div {...enter(0)}>
        <Link to={back.to} className="group/back inline-flex items-center gap-2 text-[14px] font-medium leading-[normal] text-sub hover:text-text">
          <span className="transition-transform duration-300 ease-soft group-hover/back:-translate-x-[3px]">←</span>
          {back.label}
        </Link>
      </motion.div>
      <motion.p {...enter(0.05)} className="mt-12 font-gmono text-[12px] uppercase leading-[normal] tracking-[0.04em] text-hint sm:mt-[50px]">
        {eyebrow}
      </motion.p>
      <h1 className="-mb-[0.12em] -ml-1 mt-3 overflow-hidden pb-[0.12em] text-[clamp(48px,6.4vw,80px)] font-semibold leading-[1.1] tracking-[-0.025em] text-text">
        <motion.span
          className="block"
          initial={{ y: reduce ? 0 : '100%', opacity: reduce ? 0 : 1 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: dur.slow, ease, delay: 0.1 }}
        >
          {accent(title)}
        </motion.span>
      </h1>
      <RevealWords onMount delay={0.25} text={desc} className="mt-4 max-w-[760px] text-[clamp(18px,1.8vw,22px)] leading-[1.55] text-sub" />
    </header>
  );
}
