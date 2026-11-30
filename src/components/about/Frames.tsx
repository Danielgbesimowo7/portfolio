import { motion, useReducedMotion } from 'motion/react';
import { useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { dur, ease } from '../../lib/motion';
import { Button } from '../landing/ui';
import { EMAIL } from '../../data/site';
import portrait from '../../assets/v2/portrait-3.webp';
import { OFF_CLOCK_PHOTOS } from '../../data/site';
import { Slideshow } from '../landing/OffTheClock';
import { PillPlayground } from './PillPlayground';
import { Guestbook } from './Guestbook';

/*
 * The six chapters of the About canvas. Each frame is a container-query box: laid out large
 * on the desktop canvas (≥600px wide) and compact when stacked on phones.
 */

export type FrameProps = { seen: boolean; canvas: boolean };

const reveal = (seen: boolean, delay = 0, y = 18) => ({
  initial: false as const,
  animate: seen ? { opacity: 1, y: 0 } : { opacity: 0, y },
  transition: { duration: dur.slow, ease, delay },
});

const eyebrow = 'font-gmono text-[11px] tracking-[0.06em] text-hint @[600px]:text-[13px]';
const title = 'font-medium leading-[1.02] tracking-[-0.04em] text-text';
const body = 'text-[15px] leading-[1.55] text-sub @[600px]:text-[22px]';

function Chip({ children, seen, delay }: { children: ReactNode; seen: boolean; delay: number }) {
  return (
    <motion.span
      {...reveal(seen, delay, 10)}
      className="rounded-full border border-line bg-white px-3.5 py-2 text-[12px] font-medium leading-[normal] text-sub @[600px]:px-5 @[600px]:py-3 @[600px]:text-[17px]"
    >
      {children}
    </motion.span>
  );
}

/* ── 00 Hello ─────────────────────────────────────────────────────────── */

export function HelloFrame({ seen }: FrameProps) {
  return (
    <div className="grid h-full items-center gap-8 @[600px]:grid-cols-[minmax(0,1fr)_250px] @[600px]:gap-12">
      <div>
        <motion.p {...reveal(seen)} className={eyebrow}>
          ABOUT · LAGOS, UTC+1
        </motion.p>
        <motion.h1 {...reveal(seen, 0.08)} className={`${title} mt-4 text-[44px] @[600px]:text-[92px]`}>
          Hi, I’m
          <br />
          Daniel.
        </motion.h1>
        <motion.p {...reveal(seen, 0.16)} className={`${body} mt-6 max-w-[440px]`}>
          Product designer, design engineer, maths student and model. I take problems with too many variables and
          reduce them to interfaces people understand at a glance.
        </motion.p>
      </div>
      <motion.figure
        initial={false}
        animate={seen ? { opacity: 1, rotate: 3, y: 0 } : { opacity: 0, rotate: 10, y: 30 }}
        transition={{ duration: dur.slow, ease, delay: 0.2 }}
        className="mx-auto w-[200px] rounded-[16px] border border-line bg-white p-2.5 pb-4 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.3)] @[600px]:w-[250px]"
      >
        <img src={portrait} alt="Daniel Gbesimowo" className="aspect-[4/5] w-full rounded-[10px] object-cover" draggable={false} />
        <figcaption className="mt-3 px-1 font-gmono text-[11px] text-hint">daniel.webp · 448 × 548</figcaption>
      </motion.figure>
    </div>
  );
}

/* ── 01 How it started ────────────────────────────────────────────────── */

const PROOF = [
  { k: 'Given', v: 'a problem with too many variables' },
  { k: 'Show', v: 'the working, every single step' },
  { k: '∴', v: 'a screen anyone understands at a glance' },
];

export function MathsFrame({ seen }: FrameProps) {
  return (
    <div>
      <motion.p {...reveal(seen)} className={eyebrow}>
        01 — HOW IT STARTED
      </motion.p>
      <motion.h2 {...reveal(seen, 0.08)} className={`${title} mt-4 text-[38px] @[600px]:text-[72px]`}>
        Maths came first.
      </motion.h2>

      {/* a little proof that writes itself, line by line */}
      <div className="mt-7 rounded-[18px] border border-line bg-[#fbfbfa] p-5 font-gmono @[600px]:mt-10 @[600px]:p-8">
        {PROOF.map((l, i) => (
          <motion.div
            key={l.k}
            initial={false}
            animate={seen ? { opacity: 1, clipPath: 'inset(0 0% 0 0)' } : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
            transition={{ duration: 0.9, ease, delay: 0.35 + i * 0.45 }}
            className="flex gap-4 py-1.5 text-[12px] @[600px]:gap-8 @[600px]:py-2.5 @[600px]:text-[20px]"
          >
            <span className="w-12 shrink-0 text-brand @[600px]:w-20">{l.k}</span>
            <span className="text-text">
              {l.v}
              {i === PROOF.length - 1 && <span className="ml-3 text-brand">∎</span>}
            </span>
          </motion.div>
        ))}
      </div>

      <motion.p {...reveal(seen, 1.6)} className={`${body} mt-7 @[600px]:mt-9`}>
        Mathematics is the study of structure: find what is true beneath the noise, then prove it one step at a
        time. I design the same way, and I hold every screen to that standard.
      </motion.p>
      <div className="mt-6 flex flex-wrap gap-2.5 @[600px]:mt-8 @[600px]:gap-3">
        <Chip seen={seen} delay={1.8}>
          Mathematics, University of Lagos
        </Chip>
        <Chip seen={seen} delay={1.9}>
          Structure · proof · abstraction
        </Chip>
      </div>
    </div>
  );
}

/* ── 02 What I do ─────────────────────────────────────────────────────── */

/** the kinds of product Daniel owns, each with the one that proves it */
const OWNS = [
  { kind: 'Fintech', product: 'Vanta', color: '#27a936' },
  { kind: 'AI support', product: 'Resolve', color: '#13c27e' },
  { kind: 'Creator analytics', product: 'Reva', color: '#3d7bff' },
  { kind: 'Social planning', product: 'Gadar', color: '#ff5a43' },
];

export function DesignFrame({ seen }: FrameProps) {
  return (
    <div>
      <motion.p {...reveal(seen)} className={eyebrow}>
        02 — WHAT I DO
      </motion.p>
      <motion.h2 {...reveal(seen, 0.08)} className={`${title} mt-4 text-[38px] @[600px]:text-[72px]`}>
        Design, end to end.
      </motion.h2>
      <motion.p {...reveal(seen, 0.16)} className={`${body} mt-5 @[600px]:mt-6`}>
        I own products from the first question to the shipped build: strategy, flows, interface, design system and
        every edge state, across B2B and B2C SaaS, fintech, AI and Web3.
      </motion.p>

      {/* the products I own */}
      <motion.p {...reveal(seen, 0.24)} className={`${eyebrow} mt-8 @[600px]:mt-10`}>
        PRODUCTS I OWN
      </motion.p>
      <div className="mt-3 grid grid-cols-2 gap-2 @[600px]:grid-cols-4 @[600px]:gap-3">
        {OWNS.map((o, i) => (
          <motion.div
            key={o.product}
            initial={false}
            animate={seen ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: dur.base, ease, delay: 0.3 + i * 0.07 }}
            className="rounded-[14px] border border-line bg-white px-3.5 py-3 @[600px]:px-4 @[600px]:py-4"
          >
            <p className="flex items-center gap-1.5 text-[12px] font-medium text-sub @[600px]:text-[14px]">
              <span className="size-1.5 rounded-full" style={{ backgroundColor: o.color }} />
              {o.kind}
            </p>
            <p className="mt-1 text-[17px] font-semibold tracking-[-0.02em] text-text @[600px]:text-[22px]">{o.product}</p>
          </motion.div>
        ))}
      </div>

      {/* the crafts, to play with */}
      <motion.div {...reveal(seen, 0.4)} className="mt-8 @[600px]:mt-10">
        <PillPlayground seen={seen} />
      </motion.div>

      {/* how I work */}
      <div className="mt-8 grid gap-3 @[600px]:mt-12 @[600px]:grid-cols-2 @[600px]:gap-5">
        {[
          {
            label: 'DESIGN ENGINEER',
            title: 'I build what I design.',
            body: 'Prototypes in React and TypeScript, so what ships is the design itself, not an approximation of it.',
          },
          {
            label: 'EVERY STATE',
            title: 'Nothing is left to chance.',
            body: 'Empty, loading, error and offline states are designed with the same care as the happy path.',
          },
        ].map((c, i) => (
          <motion.div
            key={c.label}
            initial={false}
            animate={seen ? { opacity: 1, y: 0, rotate: i ? 1.2 : -1.2 } : { opacity: 0, y: 30, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 1.1 + i * 0.12 }}
            className="rounded-[18px] border border-line bg-white p-5 shadow-[0_10px_24px_-14px_rgba(0,0,0,0.25)] @[600px]:p-7"
          >
            <p className="flex items-center gap-2 font-gmono text-[10px] tracking-[0.06em] text-brand @[600px]:text-[12px]">
              <span className="size-1.5 rounded-full bg-brand" />
              {c.label}
            </p>
            <p className="mt-3 text-[20px] font-semibold leading-[1.15] tracking-[-0.03em] text-text @[600px]:mt-4 @[600px]:text-[30px]">{c.title}</p>
            <p className="mt-2 text-[13px] leading-[1.5] text-sub @[600px]:mt-3 @[600px]:text-[17px]">{c.body}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ── 03 Away from Figma ───────────────────────────────────────────────── */

/** every Off-the-clock photo, split across the six prints; each one cycles like a slideshow */
const { walks: W, gym: G, food: F, style: S } = OFF_CLOCK_PHOTOS;
const PRINTS = [
  { photos: W.slice(4), label: 'Long walks', l: 40, t: 190, r: -7 },
  { photos: G, label: 'Working out', l: 270, t: 240, r: 4 },
  { photos: F, label: 'Cooking', l: 500, t: 180, r: -3 },
  { photos: S.slice(0, 2), label: 'Style', l: 730, t: 230, r: 6 },
  { photos: W.slice(0, 4), label: 'Somewhere green', l: 150, t: 470, r: 5 },
  { photos: S.slice(2), label: 'Deep in a playlist', l: 600, t: 480, r: -5 },
];

/** true on devices with a mouse or trackpad; touch screens keep normal swipe-scrolling */
const finePointer = '(hover: hover) and (pointer: fine)';
function useFinePointer() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(finePointer);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(finePointer).matches,
    () => false,
  );
}

export function OffFigmaFrame({ seen, canvas }: FrameProps) {
  const reduce = useReducedMotion();
  // photos are draggable only with a mouse; on touch, a swipe over a photo must scroll the page
  const fine = useFinePointer();
  const draggable = canvas && !reduce && fine;
  return (
    <div className="relative @[600px]:h-full">
      <motion.p {...reveal(seen)} className={eyebrow}>
        03 — OFF THE CLOCK
      </motion.p>
      <motion.h2 {...reveal(seen, 0.08)} className={`${title} mt-4 text-[38px] @[600px]:text-[72px]`}>
        Away from Figma.
      </motion.h2>

      <div className="mt-6 grid grid-cols-2 gap-4 @[600px]:mt-0 @[600px]:block">
        {PRINTS.map((p, i) => (
          <motion.figure
            key={p.label}
            drag={draggable}
            dragMomentum
            dragTransition={{ power: 0.12, timeConstant: 200 }}
            dragElastic={0.15}
            whileDrag={{ scale: 1.06, rotate: 0, zIndex: 30, boxShadow: '0 30px 60px -20px rgba(0,0,0,0.45)' }}
            whileHover={draggable ? { scale: 1.03 } : undefined}
            initial={false}
            animate={seen ? { opacity: 1, y: 0, rotate: p.r } : { opacity: 0, y: 60, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.25 + i * 0.09 }}
            style={{ '--l': `${p.l}px`, '--t': `${p.t}px` } as CSSProperties}
            className={`w-full rounded-[12px] border border-line bg-white p-2 pb-3 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.3)] @[600px]:absolute @[600px]:left-(--l) @[600px]:top-(--t) @[600px]:w-[210px] ${draggable ? 'touch-none @[600px]:cursor-grab @[600px]:active:cursor-grabbing' : ''}`}
          >
            <div className="pointer-events-none relative aspect-[258/300] w-full overflow-hidden rounded-[8px] bg-tile">
              <Slideshow photos={p.photos} title={p.label} offset={i * 700} />
            </div>
            <figcaption className="mt-2 px-1 text-[12px] font-medium text-sub @[600px]:text-[15px]">{p.label}</figcaption>
          </motion.figure>
        ))}
      </div>

      {canvas && (
        <motion.div
          {...reveal(seen, 0.9)}
          className="absolute right-6 top-6 hidden w-[230px] rotate-[3deg] rounded-[3px] bg-[#fff3b0] p-5 text-[17px] leading-[1.45] text-[#3d3a2f] shadow-[0_14px_28px_-10px_rgba(0,0,0,0.25)] @[600px]:block"
        >
          Go on, drag the photos around. I won’t mind.
        </motion.div>
      )}
    </div>
  );
}

/* ── 04 Say hi ────────────────────────────────────────────────────────── */

/* ── 04 Guestbook ─────────────────────────────────────────────────────── */

export function NotesFrame({ seen, canvas }: FrameProps) {
  return <Guestbook seen={seen} canvas={canvas} />;
}

/* ── 05 Say hi ────────────────────────────────────────────────────────── */

export function HiFrame({ seen }: FrameProps) {
  return (
    <div className="flex h-full flex-col justify-center">
      <motion.p {...reveal(seen)} className={eyebrow}>
        05 — NEXT
      </motion.p>
      <motion.h2 {...reveal(seen, 0.08)} className={`${title} mt-4 text-[38px] @[600px]:text-[68px]`}>
        Something worth
        <br />
        building?
      </motion.h2>
      <motion.p {...reveal(seen, 0.16)} className={`${body} mt-6 max-w-[620px]`}>
        If you’re building something meaningful and need a designer who cares about the thinking and the details,
        let’s talk.
      </motion.p>
      <motion.div {...reveal(seen, 0.26)} className="mt-9 flex flex-wrap gap-3" data-cursor-target>
        <Button to={`mailto:${EMAIL}`} variant="dark" arrow="→">
          Get in touch
        </Button>
        <Button to="/#work">See my work</Button>
      </motion.div>
    </div>
  );
}
