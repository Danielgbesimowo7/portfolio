import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { dur, ease } from '../../lib/motion';
import { setScrollLocked } from '../../lib/lenis';
import { screen } from '../../lib/screens';
import { PROTOTYPES } from '../../data/prototypes';
import { IPhone } from '../landing/IPhone';

/* ── The prototype modal ──────────────────────────────────────────────────
 * A phone on the left plays a user journey; the numbered journeys sit on the right (a row of
 * chips on phones). It plays on its own, one step every few seconds, and stops the moment the
 * visitor takes over: tap the screen, use Next / Back or the arrow keys, or pick a step.
 */

type Slug = keyof typeof PROTOTYPES;
const HOLD = 3.4; // seconds per step while playing

function Icon({ d, size = 14 }: { d: string; size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
      <path d={d} />
    </svg>
  );
}
const PLAY = 'M4 2.5v11a.6.6 0 0 0 .9.5l9-5.5a.6.6 0 0 0 0-1l-9-5.5a.6.6 0 0 0-.9.5Z';
const PAUSE = 'M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z';

export function PrototypeModal({ slug, open, onClose, caseLink = false }: { slug: Slug; open: boolean; onClose: () => void; caseLink?: boolean }) {
  return createPortal(
    <AnimatePresence>{open && <Modal key={slug} slug={slug} onClose={onClose} caseLink={caseLink} />}</AnimatePresence>,
    document.body,
  );
}

function Modal({ slug, onClose, caseLink }: { slug: Slug; onClose: () => void; caseLink: boolean }) {
  const proto = PROTOTYPES[slug];
  const reduce = useReducedMotion();
  const [j, setJ] = useState(0); // journey
  const [s, setS] = useState(0); // step
  const [dir, setDir] = useState(1);
  const [playing, setPlaying] = useState(!reduce);
  const p = useMotionValue(0); // progress through the current step while playing
  const journey = proto.journeys[j];
  const step = journey.steps[s];
  const last = s === journey.steps.length - 1;
  const closeRef = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [phoneW, setPhoneW] = useState(260);

  /* ── navigation ── */
  const go = useCallback(
    (nj: number, ns: number, d: number) => {
      p.set(0);
      setDir(d);
      setJ(nj);
      setS(ns);
    },
    [p],
  );
  const forward = useCallback(() => {
    if (!last) go(j, s + 1, 1);
    else go((j + 1) % proto.journeys.length, 0, 1);
  }, [go, j, s, last, proto.journeys.length]);
  const back = useCallback(() => {
    if (s > 0) go(j, s - 1, -1);
    else if (j > 0) go(j - 1, proto.journeys[j - 1].steps.length - 1, -1);
  }, [go, j, s, proto.journeys]);
  // the visitor took over: stop playing
  const manual = (fn: () => void) => {
    setPlaying(false);
    fn();
  };

  /* ── autoplay: the bar under the current step fills, then it moves on ── */
  useEffect(() => {
    if (!playing) return;
    const ctrl = animate(p, 1, { duration: (1 - p.get()) * HOLD, ease: 'linear', onComplete: forward });
    return () => ctrl.stop();
  }, [playing, j, s, p, forward]);

  /* ── keyboard, scroll lock, focus ── */
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    setScrollLocked(true);
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') manual(forward);
      else if (e.key === 'ArrowLeft') manual(back);
      else if (e.key === ' ' && (e.target as HTMLElement).tagName !== 'BUTTON') {
        e.preventDefault();
        setPlaying((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      setScrollLocked(false);
      prev?.focus?.();
    };
  }, [onClose, forward, back]);

  /* ── the phone fills the stage's height ── */
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const h = e.contentRect.height - 175; // room for the caption and controls
      const w = e.contentRect.width - 48;
      setPhoneW(Math.max(170, Math.min(300, (h * 244) / 501, w)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ── warm up the journey's screens so steps never flash ── */
  useEffect(() => {
    journey.steps.forEach(({ s: name }) => {
      const img = new Image();
      img.src = screen(name);
    });
  }, [journey]);

  return (
    <motion.div className="fixed inset-0 z-[80]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: dur.fast, ease }}>
      <div className="absolute inset-0 bg-[rgba(17,17,17,0.5)] backdrop-blur-[6px]" onClick={onClose} aria-hidden />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`${proto.name} prototype`}
        className="absolute inset-0 flex flex-col overflow-hidden bg-paper lg:inset-auto lg:left-1/2 lg:top-1/2 lg:grid lg:h-[min(780px,92vh)] lg:w-[min(1160px,94vw)] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:grid-cols-[minmax(0,1fr)_400px] lg:rounded-[28px] lg:shadow-[0_60px_120px_-40px_rgba(0,0,0,0.5)]"
        initial={{ opacity: 0, y: reduce ? 0 : 24, scale: reduce ? 1 : 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: reduce ? 0 : 16, scale: reduce ? 1 : 0.98 }}
        transition={{ duration: dur.base, ease }}
      >
        {/* phones: title bar and journey chips */}
        <div className="flex items-center justify-between px-5 pb-3 pt-5 lg:hidden">
          <p className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.02em] text-text">
            <span className="size-2 rounded-full" style={{ backgroundColor: proto.accent }} />
            {proto.name} <span className="font-gmono text-[11px] font-normal tracking-[0.04em] text-hint">PROTOTYPE</span>
          </p>
          <CloseButton onClose={onClose} />
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-3 lg:hidden" role="tablist" aria-label="Journeys">
          {proto.journeys.map((jr, i) => (
            <button
              key={jr.title}
              role="tab"
              aria-selected={i === j}
              onClick={() => manual(() => go(i, 0, i > j ? 1 : -1))}
              className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium leading-[normal] transition-colors duration-300 ${
                i === j ? 'bg-text text-white' : 'bg-white text-sub'
              }`}
            >
              <span className={`font-gmono text-[11px] ${i === j ? 'text-white/60' : 'text-hint'}`}>{String(i + 1).padStart(2, '0')}</span>
              {jr.title}
            </button>
          ))}
        </div>

        {/* the stage */}
        <div ref={stage} className="relative flex min-h-0 flex-1 flex-col items-center justify-center bg-tile px-6 pb-6 pt-4 lg:pt-8">
          <button
            type="button"
            onClick={() => manual(forward)}
            aria-label={last ? 'Next journey' : 'Next step'}
            className="relative block cursor-pointer rounded-[44px] focus-visible:outline-offset-8"
          >
            <IPhone width={phoneW}>
              <AnimatePresence initial={false} custom={dir}>
                <motion.img
                  key={`${j}-${s}`}
                  src={screen(step.s)}
                  alt={`${proto.name}: ${step.caption}`}
                  draggable={false}
                  custom={dir}
                  className="absolute inset-0 size-full max-w-none object-cover object-top"
                  variants={{
                    enter: (d: number) => ({ x: reduce ? 0 : `${d * 36}%`, opacity: 0 }),
                    show: { x: 0, opacity: 1 },
                    leave: (d: number) => ({ x: reduce ? 0 : `${d * -18}%`, opacity: 0 }),
                  }}
                  initial="enter"
                  animate="show"
                  exit="leave"
                  transition={{ duration: 0.45, ease }}
                />
              </AnimatePresence>
            </IPhone>
          </button>

          {/* step progress, caption and controls */}
          <div className="mt-12 w-full max-w-[420px]">
            <div className="flex gap-1.5" aria-hidden>
              {journey.steps.map((_, i) => (
                <span key={i} className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-[#dcdcd8]">
                  {i < s && <span className="absolute inset-0 bg-text" />}
                  {i === s && <motion.span className="absolute inset-0 origin-left bg-text" style={{ scaleX: playing ? p : 1 }} />}
                </span>
              ))}
            </div>
            <div className="mt-4 flex items-start justify-between gap-4">
              <div className="min-h-[52px] min-w-0" aria-live="polite">
                <p className="font-gmono text-[11px] leading-[normal] tracking-[0.04em] text-hint">
                  STEP {s + 1} OF {journey.steps.length}
                </p>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={`${j}-${s}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25, ease }}
                    className="mt-1.5 text-[15px] leading-[1.45] text-text sm:text-[16px]"
                  >
                    {step.caption}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <RoundButton label="Back" onClick={() => manual(back)} disabled={j === 0 && s === 0}>
                  ←
                </RoundButton>
                <RoundButton label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((v) => !v)} dark>
                  <Icon d={playing ? PAUSE : PLAY} size={12} />
                </RoundButton>
                <RoundButton label={last ? 'Next journey' : 'Next'} onClick={() => manual(forward)}>
                  →
                </RoundButton>
              </div>
            </div>
          </div>
        </div>

        {/* desktop: the journeys */}
        <aside className="hidden min-h-0 flex-col border-l border-line bg-paper lg:flex">
          <div className="flex items-start justify-between px-7 pb-5 pt-7">
            <div>
              <p className="font-gmono text-[11px] leading-[normal] tracking-[0.04em] text-hint">PROTOTYPE</p>
              <p className="mt-2 flex items-center gap-2.5 text-[28px] font-semibold leading-none tracking-[-0.025em] text-text">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: proto.accent }} />
                {proto.name}
              </p>
            </div>
            <CloseButton onClose={onClose} innerRef={closeRef} />
          </div>
          <ol className="min-h-0 flex-1 overflow-y-auto border-t border-line px-3 py-3" aria-label="Journeys">
            {proto.journeys.map((jr, i) => {
              const on = i === j;
              return (
                <li key={jr.title}>
                  <button
                    type="button"
                    onClick={() => manual(() => go(i, 0, i > j ? 1 : -1))}
                    aria-current={on ? 'true' : undefined}
                    className={`flex w-full items-baseline gap-3.5 rounded-[14px] px-4 py-3.5 text-left transition-colors duration-300 ${on ? 'bg-white shadow-[0_8px_24px_-16px_rgba(0,0,0,0.25)]' : 'hover:bg-white/60'}`}
                  >
                    <span className={`font-gmono text-[12px] font-medium leading-[normal] ${on ? 'text-brand' : 'text-hint'}`}>{String(i + 1).padStart(2, '0')}</span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[17px] font-medium leading-[1.25] tracking-[-0.01em] ${on ? 'text-text' : 'text-sub'}`}>{jr.title}</span>
                      <span className="mt-1 block font-gmono text-[11px] leading-[normal] text-hint">{jr.steps.length} steps</span>
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.ol
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: dur.base, ease }}
                        className="overflow-hidden pl-[46px] pr-3"
                      >
                        {jr.steps.map((st, k) => (
                          <li key={k}>
                            <button
                              type="button"
                              onClick={() => manual(() => go(j, k, k > s ? 1 : -1))}
                              className={`flex w-full gap-2.5 py-1.5 text-left text-[13px] leading-[1.4] transition-colors duration-300 ${k === s ? 'text-text' : 'text-hint hover:text-sub'}`}
                            >
                              <span className={`mt-[6px] size-1.5 shrink-0 rounded-full transition-colors duration-300 ${k === s ? 'bg-text' : k < s ? 'bg-[#bdbdb9]' : 'bg-line'}`} />
                              {st.caption}
                            </button>
                          </li>
                        ))}
                        <li className="h-2" />
                      </motion.ol>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>
          <div className="flex items-center justify-between gap-3 border-t border-line px-7 py-4">
            <p className="font-gmono text-[11px] leading-[1.5] text-hint">Tap the screen or use ← → · space to pause</p>
            {caseLink && (
              <Link to={`/work/${slug}`} onClick={onClose} className="shrink-0 text-[13px] font-medium text-text underline decoration-line underline-offset-4 hover:decoration-text">
                Read the case study →
              </Link>
            )}
          </div>
        </aside>
      </motion.div>
    </motion.div>
  );
}

function CloseButton({ onClose, innerRef }: { onClose: () => void; innerRef?: Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={innerRef}
      type="button"
      onClick={onClose}
      aria-label="Close prototype"
      className="grid size-10 place-items-center rounded-full bg-white text-[18px] text-text shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-transform duration-300 ease-soft hover:rotate-90"
    >
      ×
    </button>
  );
}

function RoundButton({ label, onClick, disabled, dark, children }: { label: string; onClick: () => void; disabled?: boolean; dark?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`grid size-10 place-items-center rounded-full text-[15px] transition-[transform,opacity] duration-300 ease-soft active:scale-95 disabled:opacity-30 ${
        dark ? 'bg-text text-white' : 'bg-white text-text shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:-translate-y-0.5'
      }`}
    >
      {children}
    </button>
  );
}

/** "Try the prototype": the pill that opens the modal. */
export function PrototypeButton({ slug, caseLink = false, className = '' }: { slug: Slug; caseLink?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`group/pb inline-flex shrink-0 items-center gap-2.5 rounded-full bg-text py-[13px] pl-[14px] pr-[22px] text-[15px] font-medium leading-[normal] text-white transition-transform duration-300 ease-soft hover:-translate-y-0.5 active:scale-[0.97] ${className}`}
      >
        <span className="grid size-6 place-items-center rounded-full bg-white/15 transition-colors duration-300 group-hover/pb:bg-brand">
          <Icon d={PLAY} size={10} />
        </span>
        Try the prototype
      </button>
      <PrototypeModal slug={slug} open={open} onClose={() => setOpen(false)} caseLink={caseLink} />
    </>
  );
}
