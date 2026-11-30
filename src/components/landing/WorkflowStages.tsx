import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { dur, ease } from '../../lib/motion';
import { ScaleBox } from '../ScaleBox';

/* ── How I work: four stages, one at a time ──────────────────────────────
 * A list on the left, a stage on the right. Each stage has a small live visual of the work
 * itself (a brief, a screen and its states, a component, a release). It advances on its own
 * while on screen, pauses on hover, and any stage can be picked. Phones get an accordion.
 */

const HOLD = 6; // seconds per stage

export type Stage = { n: string; title: string; body: string; tools: ReactNode };

/* ── visuals, each designed at 640 × 400 ── */

const card = 'rounded-[18px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_24px_48px_-28px_rgba(0,0,0,0.28)]';
const mono = 'font-gmono text-[11px] leading-[normal] tracking-[0.04em]';

function FrameVisual() {
  const row = (k: string, v: ReactNode, d: number) => (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: dur.base, ease, delay: d }}
      className="grid grid-cols-[110px_1fr] gap-4 border-t border-line py-3.5 first:border-t-0"
    >
      <span className={`${mono} pt-[3px] text-hint`}>{k}</span>
      <span className="text-[15px] leading-[1.45] text-text">{v}</span>
    </motion.div>
  );
  return (
    <div className="relative h-[400px] w-[640px]">
      <div className={`${card} absolute left-[110px] top-[48px] w-[420px] px-6 pb-3 pt-5`}>
        <div className="flex items-center justify-between">
          <span className={`${mono} text-text`}>BRIEF</span>
          <span className={`${mono} text-hint`}>v3</span>
        </div>
        <div className="mt-3">
          {row('PROBLEM', 'Plans die in the group chat.', 0.1)}
          {row('FOR', 'Friend groups of three to eight', 0.2)}
          {row(
            'ASSUMPTION',
            <span className="relative">
              <span className="relative text-hint">
                People want another chat
                <motion.span
                  className="absolute left-0 top-1/2 h-[1.5px] w-full origin-left bg-hint"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: dur.base, ease, delay: 0.9 }}
                />
              </span>
              <motion.span
                className="mt-1 block font-medium text-text"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: dur.base, ease, delay: 1.4 }}
              >
                People want a decision
              </motion.span>
            </span>,
            0.3,
          )}
          {row('SUCCESS', 'A plan confirmed in under two minutes', 0.4)}
        </div>
      </div>
    </div>
  );
}

const STATES = ['Empty', 'Loading', 'Error', 'Ready'] as const;

function DesignVisual() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % STATES.length), 1300);
    return () => clearInterval(t);
  }, []);
  const s = STATES[i];
  return (
    <div className="relative h-[400px] w-[640px] bg-[radial-gradient(#dcdcd8_1px,transparent_1px)] bg-[length:18px_18px]">
      <p className={`${mono} absolute left-[150px] top-[34px] text-select`}>Plans / {s}</p>
      <div className={`${card} absolute left-[150px] top-[56px] h-[300px] w-[190px] overflow-hidden rounded-[22px] p-4 ring-2 ring-select`}>
        <div className="h-2.5 w-16 rounded-full bg-text" />
        <div className="mt-1.5 h-2 w-24 rounded-full bg-line" />
        <AnimatePresence mode="wait">
          <motion.div key={s} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease }} className="mt-5">
            {s === 'Empty' && (
              <div className="flex flex-col items-center pt-8 text-center">
                <div className="size-12 rounded-2xl bg-tile" />
                <div className="mt-4 h-2 w-24 rounded-full bg-text/80" />
                <div className="mt-2 h-2 w-28 rounded-full bg-line" />
                <div className="mt-5 h-7 w-24 rounded-full bg-text" />
              </div>
            )}
            {s === 'Loading' && (
              <div className="flex flex-col gap-2.5">
                {[0, 1, 2, 3].map((k) => (
                  <motion.div
                    key={k}
                    className="h-11 rounded-xl bg-tile"
                    animate={{ opacity: [1, 0.45, 1] }}
                    transition={{ duration: 1, repeat: Infinity, delay: k * 0.12 }}
                  />
                ))}
              </div>
            )}
            {s === 'Error' && (
              <div className="flex flex-col items-center pt-8 text-center">
                <div className="grid size-12 place-items-center rounded-2xl bg-[#fdecea] text-[18px] font-semibold text-[#e5484d]">!</div>
                <div className="mt-4 h-2 w-28 rounded-full bg-text/80" />
                <div className="mt-2 h-2 w-20 rounded-full bg-line" />
                <div className="mt-5 h-7 w-20 rounded-full border border-line" />
              </div>
            )}
            {s === 'Ready' && (
              <div className="flex flex-col gap-2.5">
                {['#ff5a43', '#0d99ff', '#1fa35b', '#9747ff'].map((c) => (
                  <div key={c} className="flex items-center gap-2.5 rounded-xl border border-line p-2.5">
                    <span className="size-6 shrink-0 rounded-lg" style={{ backgroundColor: c }} />
                    <span className="flex-1">
                      <span className="block h-2 w-16 rounded-full bg-text/80" />
                      <span className="mt-1.5 block h-1.5 w-10 rounded-full bg-line" />
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {/* the states every screen has to answer */}
      <div className="absolute left-[372px] top-[118px] flex flex-col gap-2.5">
        {STATES.map((name, k) => (
          <div
            key={name}
            className={`flex w-[128px] items-center gap-2.5 rounded-full px-3.5 py-2 text-[13px] font-medium leading-[normal] transition-colors duration-300 ${
              k === i ? 'bg-text text-white' : 'bg-white text-sub shadow-[0_0_0_1px_rgba(0,0,0,0.06)]'
            }`}
          >
            <span className={`size-1.5 rounded-full ${k === i ? 'bg-white' : 'bg-line'}`} />
            {name}
          </div>
        ))}
      </div>
    </div>
  );
}

function BuildVisual() {
  const lines: [string, string][][] = [
    [['#9747ff', '<Button']],
    [['#0d99ff', '  variant'], ['#6b6b6b', '='], ['#1fa35b', '"dark"']],
    [['#0d99ff', '  onClick'], ['#6b6b6b', '={'], ['#111', 'confirm'], ['#6b6b6b', '}']],
    [['#9747ff', '>']],
    [['#111', '  Confirm plan']],
    [['#9747ff', '</Button>']],
  ];
  return (
    <div className="relative h-[400px] w-[640px]">
      <div className={`${card} absolute left-[48px] top-[66px] w-[300px] overflow-hidden`}>
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <span className="size-2 rounded-full bg-[#e0e0dd]" />
          <span className="size-2 rounded-full bg-[#e0e0dd]" />
          <span className="size-2 rounded-full bg-[#e0e0dd]" />
          <span className={`${mono} ml-2 text-sub`}>plan.tsx</span>
        </div>
        <div className="px-4 py-4 font-gmono text-[13px] leading-[1.75]">
          {lines.map((l, k) => (
            <motion.div key={k} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease, delay: 0.15 + k * 0.12 }} className="flex">
              <span className="w-6 shrink-0 text-hint">{k + 1}</span>
              <span className="whitespace-pre">
                {l.map(([c, t], j) => (
                  <span key={j} style={{ color: c }}>
                    {t}
                  </span>
                ))}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
      <div className={`${card} absolute left-[372px] top-[96px] grid h-[208px] w-[220px] place-items-center`}>
        <span className={`${mono} absolute left-4 top-3.5 text-hint`}>PREVIEW</span>
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: [0.9, 1, 1, 0.96, 1] }}
          transition={{ duration: 2.4, delay: 1, times: [0, 0.2, 0.7, 0.8, 1], repeat: Infinity, repeatDelay: 0.8 }}
          className="rounded-full bg-text px-5 py-3 text-[14px] font-medium leading-[normal] text-white"
        >
          Confirm plan
        </motion.span>
      </div>
    </div>
  );
}

function ShipVisual() {
  const steps = [
    ['Pushed', 'feat: confirm flow'],
    ['Built', 'in 38s'],
    ['Preview', 'checked on desktop and mobile'],
    ['Production', 'live'],
  ];
  return (
    <div className="relative h-[400px] w-[640px]">
      <div className={`${card} absolute left-[130px] top-[60px] w-[380px] px-6 py-5`}>
        <div className="flex items-center justify-between">
          <span className={`${mono} text-text`}>RELEASE</span>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.1 }}
            className="flex items-center gap-1.5 rounded-full bg-[#e8f6ee] px-2.5 py-1 text-[12px] font-medium leading-[normal] text-live"
          >
            <motion.span className="size-1.5 rounded-full bg-live" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
            Ready
          </motion.span>
        </div>
        <ol className="relative mt-5">
          <span aria-hidden className="absolute bottom-3 left-[7px] top-3 w-px bg-line" />
          {steps.map(([k, v], i) => (
            <motion.li
              key={k}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: dur.base, ease, delay: 0.2 + i * 0.45 }}
              className="relative flex items-center gap-4 py-2.5"
            >
              <span className={`relative z-10 grid size-[15px] place-items-center rounded-full ${i === steps.length - 1 ? 'bg-live' : 'bg-text'}`}>
                <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden>
                  <path d="M1.5 4.2 3.2 5.8 6.5 2.2" fill="none" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="text-[15px] font-medium leading-[normal] text-text">{k}</span>
              <span className="ml-auto text-[13px] leading-[normal] text-sub">{v}</span>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const VISUALS = [FrameVisual, DesignVisual, BuildVisual, ShipVisual];

function Visual({ i }: { i: number }) {
  const V = VISUALS[i];
  return (
    <ScaleBox width={640} height={400} className="mx-auto">
      <V />
    </ScaleBox>
  );
}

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
                      <span className="-ml-[34px] mt-5 block overflow-hidden rounded-[20px] bg-tile p-2 lg:hidden">
                        <Visual i={i} />
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>
                {wide && <Bar p={p} on={on} />}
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
          <div className="relative flex flex-1 items-center px-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                className="w-full"
                initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                transition={{ duration: dur.base, ease }}
              >
                <Visual i={active} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
