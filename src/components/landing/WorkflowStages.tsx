import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { dur, ease } from '../../lib/motion';
import { ProcessCanvas } from './ProcessCanvas';

/* ── How I work: four stages, one at a time ──────────────────────────────
 * A list on the left; on the right, one living piece (ProcessCanvas) that evolves with the
 * stage. It advances on its own while on screen, pauses on hover, and any stage can be picked.
 * Phones get an accordion with the piece inside the open stage.
 */

const HOLD = 6; // seconds per stage

export type Stage = { n: string; title: string; body: string; tools: ReactNode };

/* ── the switcher ── */

function Bar({ p, on }: { p: MotionValue<number>; on: boolean }) {
  return (
    <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-line">
      {on && <motion.span className="absolute inset-0 origin-left bg-text" style={{ scaleX: p }} />}
    </span>
  );
}

/** auto-advance only where the stages sit beside the visual; on phones the accordion would shift the page */
const wideQuery = '(min-width: 1024px)';
const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia(wideQuery);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(wideQuery).matches, () => true);

export function WorkflowStages({ stages }: { stages: Stage[] }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.45 });
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const p = useMotionValue(0);
  const wide = useWide();
  const running = inView && !hover && !reduce && wide;

  // the bar under the active stage fills over HOLD seconds, then the next stage takes over
  useEffect(() => {
    if (!running) return;
    const ctrl = animate(p, 1, {
      duration: (1 - p.get()) * HOLD,
      ease: 'linear',
      onComplete: () => {
        p.set(0);
        setActive((a) => (a + 1) % stages.length);
      },
    });
    return () => ctrl.stop();
  }, [running, active, p, stages.length]);

  const pick = (i: number) => {
    p.set(0);
    setActive(i);
  };

  return (
    <div
      ref={root}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
      className="grid gap-8 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:gap-14"
    >
      <ol className="border-t border-line">
        {stages.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.n} className="relative">
              <button
                type="button"
                onClick={() => pick(i)}
                aria-expanded={on}
                className="group/st relative flex w-full flex-col py-6 text-left"
              >
                <span className="flex items-baseline gap-4">
                  <span className={`font-gmono text-[12px] font-medium leading-[normal] transition-colors duration-300 ${on ? 'text-brand' : 'text-hint'}`}>{s.n}</span>
                  <span
                    className={`text-[26px] font-medium leading-[1.15] tracking-[-0.03em] transition-colors duration-300 sm:text-[30px] ${
                      on ? 'text-text' : 'text-hint group-hover/st:text-sub'
                    }`}
                  >
                    {s.title}
                  </span>
                </span>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.span
                      key="body"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: dur.base, ease }}
                      className="block overflow-hidden pl-[34px]"
                    >
                      <span className="block pt-3 text-[16px] leading-[1.55] text-sub">{s.body}</span>
                      <span className="mt-4 flex flex-wrap gap-2">{s.tools}</span>
                      {/* phones: the visual sits inside the open stage */}
                      <span className="-ml-[34px] mt-5 block overflow-hidden rounded-[20px] bg-tile lg:hidden">
                        <ProcessCanvas stage={i} />
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>
                <Bar p={p} on={on && wide} />
              </button>
            </li>
          );
        })}
      </ol>

      {/* the stage, large */}
      <div className="relative hidden overflow-hidden rounded-[28px] bg-tile lg:block">
        <div className="flex h-full min-h-[480px] flex-col">
          <div className="flex items-center justify-between px-7 pt-6">
            <span className="font-gmono text-[12px] leading-[normal] tracking-[0.04em] text-hint">
              {stages[active].n} / {String(stages.length).padStart(2, '0')}
            </span>
            <span className="font-gmono text-[12px] uppercase leading-[normal] tracking-[0.04em] text-text">{stages[active].title}</span>
          </div>
          <div className="relative flex flex-1 items-center">
            <ProcessCanvas stage={active} />
          </div>
        </div>
      </div>
    </div>
  );
}
