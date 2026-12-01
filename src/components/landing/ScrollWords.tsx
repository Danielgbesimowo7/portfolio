import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useRef, type ElementType } from 'react';

/** A run of text with its own styling, e.g. the grey clause in the intro paragraph. */
export type Segment = string | { text: string; className?: string };

/** Unlit words sit at this opacity, so the whole sentence is readable before it lights up. */
const DIM = 0.18;

function Word({
  children,
  className,
  progress,
  range,
}: {
  children: string;
  className?: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [DIM, 1]);
  return (
    <motion.span className={className} style={{ opacity }}>
      {children}
    </motion.span>
  );
}

/**
 * Scroll-linked reading highlight: every word starts dim and lights up in order as the text
 * travels up the viewport (and dims again on the way back). Opacity only, so it stays cheap.
 *
 * `offset` is passed to `useScroll`; the default finishes the sentence by the time its top
 * reaches 40% of the viewport.
 */
export function ScrollWords({
  segments,
  as: Tag = 'p',
  className,
  offset = ['start 0.9', 'start 0.4'],
}: {
  segments: Segment[];
  as?: ElementType;
  className?: string;
  offset?: [string, string];
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    // motion's offset type is a template-literal union; plain strings are fine at runtime
    offset: offset as never,
  });

  // *word* in a plain string is an accent: a serif italic word inside the headline
  const parts: Segment[] = segments.flatMap((seg): Segment[] =>
    typeof seg === 'string'
      ? seg.split(/(\*[^*]+\*)/).filter(Boolean).map((t): Segment => (t.startsWith('*') && t.endsWith('*') ? { text: t.slice(1, -1), className: 'accent' } : t))
      : [seg],
  );

  // a "\n" in the text forces a line break (rendered from md up, like the design)
  const words = parts.flatMap((seg) => {
    const { text, className: cls } = typeof seg === 'string' ? { text: seg, className: undefined } : seg;
    return text.split('\n').flatMap((line, li) => [
      ...(li > 0 ? [{ w: '', cls, br: true }] : []),
      ...line
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => ({ w, cls, br: false })),
    ]);
  });
  const n = words.length;

  return (
    <Tag ref={ref} className={className}>
      {/* screen readers get the sentence once, not word by word */}
      <span className="sr-only">{words.filter((x) => !x.br).map((x) => x.w).join(' ')}</span>
      <span aria-hidden>
        {words.map(({ w, cls, br }, i) =>
          br ? (
            <br key={i} className="hidden md:block" />
          ) : reduce ? (
            <span key={i} className={cls}>
              {w}{' '}
            </span>
          ) : (
            <span key={i}>
              <Word className={cls} progress={scrollYProgress} range={[i / n, (i + 1) / n]}>
                {w}
              </Word>{' '}
            </span>
          ),
        )}
      </span>
    </Tag>
  );
}
