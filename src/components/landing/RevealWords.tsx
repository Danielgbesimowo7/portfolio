import { motion, useReducedMotion } from 'motion/react';
import { ease } from '../../lib/motion';

/** Per-word delay; long paragraphs are capped so the last word never waits too long. */
const STEP = 0.014;
const MAX_SPREAD = 0.6;

/**
 * Paragraph entrance: the words rise a few pixels and fade in, one after another, like the
 * line is being set. Runs once, when the paragraph scrolls into view (or on mount for the hero).
 */
export function RevealWords({
  text,
  className,
  delay = 0,
  onMount = false,
}: {
  text: string;
  className?: string;
  delay?: number;
  /** animate straight away instead of waiting to be scrolled into view */
  onMount?: boolean;
}) {
  const reduce = useReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  const step = Math.min(STEP, MAX_SPREAD / Math.max(words.length, 1));

  const trigger = onMount
    ? { animate: 'show' }
    : { whileInView: 'show', viewport: { once: true, margin: '-10% 0px' } };

  return (
    <motion.p
      className={className}
      initial="hidden"
      {...trigger}
      variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : step, delayChildren: delay } } }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <span key={i}>
            <motion.span
              className="inline-block"
              variants={{
                hidden: { opacity: 0, y: reduce ? 0 : '0.45em' },
                show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
              }}
            >
              {w}
            </motion.span>{' '}
          </span>
        ))}
      </span>
    </motion.p>
  );
}
