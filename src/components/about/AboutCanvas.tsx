import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type PointerEvent } from 'react';
import { dur, ease } from '../../lib/motion';
import { scrollToY } from '../../lib/lenis';
import cursorIcon from '../../assets/v2/cursor.svg';
import { DesignFrame, HelloFrame, HiFrame, MathsFrame, NotesFrame, OffFigmaFrame, type FrameProps } from './Frames';

/* ── The canvas ───────────────────────────────────────────────────────────
 * A Figma-like board in canvas units. Scrolling flies a camera between the frames: it zooms
 * out, travels, and settles on the next chapter. Daniel's cursor guides and comments; the
 * visitor gets their own cursor. On phones the frames simply stack.
 */

const CANVAS = { w: 3600, h: 3700 };

type Chapter = {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  Body: ComponentType<FrameProps>;
  /** where Daniel's cursor points, relative to the frame */
  cursor: [number, number];
  comment: string;
};

const CHAPTERS: Chapter[] = [
  { id: 'hello', name: 'Hello', x: 260, y: 360, w: 860, h: 620, Body: HelloFrame, cursor: [700, 120], comment: 'Hi! Scroll, I’ll show you around.' },
  { id: 'maths', name: 'How it started', x: 1500, y: 160, w: 860, h: 700, Body: MathsFrame, cursor: [640, 70], comment: 'This is where it all started.' },
  { id: 'design', name: 'What I do', x: 2560, y: 720, w: 860, h: 1120, Body: DesignFrame, cursor: [800, 20], comment: 'This is how I work.' },
  { id: 'off', name: 'Away from Figma', x: 1460, y: 1520, w: 1020, h: 860, Body: OffFigmaFrame, cursor: [470, 610], comment: 'Drag these around, go on.' },
  { id: 'notes', name: 'Guestbook', x: 700, y: 2620, w: 1500, h: 900, Body: NotesFrame, cursor: [900, 40], comment: 'Leave a note. I read every one.' },
  { id: 'hi', name: 'Say hi', x: 2420, y: 2760, w: 960, h: 640, Body: HiFrame, cursor: [540, 500], comment: 'My inbox is always open.' },
];
const N = CHAPTERS.length;
/** progress at which each chapter is centred */
const AT = CHAPTERS.map((_, i) => i / (N - 1));
const HOLD = 0.32 / (N - 1); // half-width of the still part around each chapter

type Cam = { x: number; y: number; z: number };

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function fit(c: Chapter, w: number, h: number) {
  return Math.min((w - 120) / c.w, (h - 260) / c.h, 0.92);
}

/** Camera keyframes: hold on each chapter, pull back to an overview between them. */
function keyframes(w: number, h: number, reduce: boolean): { t: number; cam: Cam }[] {
  const cams = CHAPTERS.map((c) => ({ x: c.x + c.w / 2, y: c.y + c.h / 2, z: fit(c, w, h) }));
  const k: { t: number; cam: Cam }[] = [];
  cams.forEach((cam, i) => {
    k.push({ t: Math.max(0, AT[i] - HOLD), cam });
    k.push({ t: Math.min(1, AT[i] + HOLD), cam });
    if (i < N - 1) {
      const next = cams[i + 1];
      const pull = reduce ? 1 : 0.58;
      k.push({ t: (AT[i] + AT[i + 1]) / 2, cam: { x: (cam.x + next.x) / 2, y: (cam.y + next.y) / 2, z: Math.min(cam.z, next.z) * pull } });
    }
  });
  return k;
}

function camAt(t: number, w: number, h: number, reduce: boolean): Cam {
  const k = keyframes(w, h, reduce);
  if (t <= k[0].t) return k[0].cam;
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i];
    const b = k[i + 1];
    if (t <= b.t) {
      const u = smooth((t - a.t) / Math.max(b.t - a.t, 1e-6));
      // zoom interpolates in log space so the fly-out feels even
      return { x: lerp(a.cam.x, b.cam.x, u), y: lerp(a.cam.y, b.cam.y, u), z: Math.exp(lerp(Math.log(a.cam.z), Math.log(b.cam.z), u)) };
    }
  }
  return k[k.length - 1].cam;
}

/** Daniel's cursor: rests on each chapter's point of interest, glides between them. */
function cursorAt(t: number) {
  const pts = CHAPTERS.map((c) => ({ x: c.x + c.cursor[0], y: c.y + c.cursor[1] }));
  for (let i = 0; i < N - 1; i++) {
    const start = AT[i] + HOLD * 0.6;
    const end = AT[i + 1] - HOLD * 0.2;
    if (t <= start) return pts[i];
    if (t <= end) {
      const u = smooth((t - start) / (end - start));
      // arc slightly, like a hand moving the mouse
      const arc = Math.sin(u * Math.PI) * 120;
      return { x: lerp(pts[i].x, pts[i + 1].x, u), y: lerp(pts[i].y, pts[i + 1].y, u) - arc };
    }
  }
  return pts[N - 1];
}

/* ── pieces ───────────────────────────────────────────────────────────── */

function Connector({ from, to, progress, range }: { from: Chapter; to: Chapter; progress: MotionValue<number>; range: [number, number] }) {
  const length = useTransform(progress, range, [0, 1]);
  const a = { x: from.x + from.w / 2, y: from.y + from.h / 2 };
  const b = { x: to.x + to.w / 2, y: to.y + to.h / 2 };
  const mx = (a.x + b.x) / 2;
  const d = `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
  return (
    <>
      <path d={d} fill="none" stroke="#d9d9d6" strokeWidth={3} strokeDasharray="10 12" />
      <motion.path d={d} fill="none" stroke="#f24800" strokeWidth={4} strokeLinecap="round" style={{ pathLength: length }} />
    </>
  );
}

function FrameBox({ c, i, seen, active }: { c: Chapter; i: number; seen: boolean; active: boolean }) {
  return (
    <div className="absolute" style={{ left: c.x, top: c.y, width: c.w, height: c.h }}>
      {/* frame name, like Figma's */}
      <p className={`absolute -top-9 left-1 font-gmono text-[17px] transition-colors duration-500 ${active ? 'text-select' : 'text-hint'}`}>
        # {String(i).padStart(2, '0')} — {c.name}
      </p>
      <div
        className={`@container h-full overflow-visible rounded-[28px] bg-white p-14 transition-shadow duration-700 ${
          active ? 'shadow-[0_0_0_3px_#0d99ff,0_40px_80px_-40px_rgba(0,0,0,0.25)]' : 'shadow-[0_0_0_1px_#e8e8e6,0_30px_60px_-40px_rgba(0,0,0,0.2)]'
        }`}
      >
        <c.Body seen={seen} canvas />
      </div>
    </div>
  );
}

function DanielCursor({ progress, scale, active }: { progress: MotionValue<number>; scale: MotionValue<number>; active: number }) {
  const reduce = useReducedMotion();
  const x = useTransform(progress, (t) => cursorAt(t).x);
  const y = useTransform(progress, (t) => cursorAt(t).y);
  const sx = useSpring(x, { stiffness: 120, damping: 22 });
  const sy = useSpring(y, { stiffness: 120, damping: 22 });
  return (
    <motion.div className="pointer-events-none absolute left-0 top-0 z-40" style={{ x: reduce ? x : sx, y: reduce ? y : sy }}>
      <motion.div className="origin-top-left" style={{ scale }}>
        <img src={cursorIcon} alt="" width={26} height={28} className="block" />
        <span className="absolute left-5 top-7 whitespace-nowrap rounded-full bg-brand px-2.5 py-1 text-[13px] font-medium text-white">Daniel</span>
        <AnimatePresence mode="wait">
          <motion.p
            key={active}
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: dur.base, ease, delay: 0.35 } }}
            exit={{ opacity: 0, y: -4, transition: { duration: dur.fast } }}
            className="absolute left-5 top-[62px] w-max max-w-[260px] rounded-[14px] rounded-tl-[4px] bg-white px-3.5 py-2.5 text-[14px] leading-[1.4] text-text shadow-[0_10px_30px_-8px_rgba(0,0,0,0.25)] ring-1 ring-line"
          >
            {CHAPTERS[active].comment}
          </motion.p>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

/** The visitor's own multiplayer cursor. */
function YouCursor({ x, y, visible }: { x: MotionValue<number>; y: MotionValue<number>; visible: boolean }) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 z-50"
      style={{ x, y }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: dur.fast }}
    >
      <svg width="22" height="24" viewBox="0 0 22 24" className="-ml-[2px] -mt-[2px] block drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]">
        <path d="M2 2L19 10.5L11.5 12.5L8 21L2 2Z" fill="#0d99ff" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <span className="absolute left-4 top-6 whitespace-nowrap rounded-full bg-select px-2.5 py-1 text-[12px] font-medium text-white">You</span>
    </motion.div>
  );
}

/* ── main ─────────────────────────────────────────────────────────────── */

export function AboutCanvas() {
  const reduce = !!useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const vw = useMotionValue(1440);
  const vh = useMotionValue(900);
  const [active, setActive] = useState(0);
  const [seenUpTo, setSeenUpTo] = useState(0);
  const [isCanvas, setIsCanvas] = useState(true);
  const [pointer, setPointer] = useState(false);
  const px = useMotionValue(-100);
  const py = useMotionValue(-100);

  useLayoutEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsCanvas(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      vw.set(e.contentRect.width);
      vh.set(e.contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [vw, vh, isCanvas]);

  useMotionValueEvent(scrollYProgress, 'change', (t) => {
    const i = Math.max(0, Math.min(N - 1, Math.round(t * (N - 1))));
    setActive(i);
    // start revealing the next frame while the camera is still flying towards it
    const seen = Math.max(0, Math.min(N - 1, Math.ceil(t * (N - 1) - 0.2)));
    setSeenUpTo((s) => Math.max(s, seen));
  });

  const transform = useTransform([scrollYProgress, vw, vh] as MotionValue<number>[], ([t, w, h]: number[]) => {
    const c = camAt(t, w, h, reduce);
    return `translate3d(${w / 2 - c.x * c.z}px, ${h / 2 + 24 - c.y * c.z}px, 0) scale(${c.z})`;
  });
  const zoom = useTransform([scrollYProgress, vw, vh] as MotionValue<number>[], ([t, w, h]: number[]) => camAt(t, w, h, reduce).z);
  const zoomLabel = useTransform(zoom, (z) => `${Math.round(z * 100)}%`);
  const counterScale = useTransform(zoom, (z) => 1 / z);

  const jump = (i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + AT[i] * (el.offsetHeight - window.innerHeight));
  };

  // keyboard: arrow keys move between chapters while the canvas is on screen
  useEffect(() => {
    if (!isCanvas) return;
    const onKey = (e: KeyboardEvent) => {
      // typing in the guestbook shouldn't fly the camera to another frame
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const r = section.current?.getBoundingClientRect();
      if (!r || r.top > 0 || r.bottom < window.innerHeight) return;
      if (e.key === 'ArrowRight') jump(Math.min(N - 1, active + 1));
      if (e.key === 'ArrowLeft') jump(Math.max(0, active - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(e.clientX - r.left);
    py.set(e.clientY - r.top);
  };

  /* phones: frames stacked, no camera */
  if (!isCanvas) {
    return (
      <section className="bg-[radial-gradient(#dcdcd8_1px,transparent_1px)] bg-[length:22px_22px] px-4 pb-16 pt-[120px]">
        <div className="flex flex-col gap-12">
          {CHAPTERS.map((c, i) => (
            <div key={c.id}>
              <p className="mb-2 ml-1 font-gmono text-[11px] text-hint">
                # {String(i).padStart(2, '0')} — {c.name}
              </p>
              <div className="@container rounded-[22px] bg-white p-6 shadow-[0_0_0_1px_#e8e8e6,0_20px_40px_-30px_rgba(0,0,0,0.2)]">
                <c.Body seen canvas={false} />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={section} aria-label="About Daniel, as a design canvas" style={{ height: `${N * 115 + 40}vh` }} className="relative">
      <div
        ref={viewport}
        onPointerMove={move}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setPointer(true)}
        onPointerLeave={() => setPointer(false)}
        className={`sticky top-0 h-screen overflow-hidden bg-[#f3f3f1] ${pointer ? 'cursor-none [&_*]:cursor-none' : ''}`}
      >
        {/* the board */}
        <motion.div
          className="absolute left-0 top-0 origin-top-left bg-[radial-gradient(#d5d5d1_1.5px,transparent_1.5px)] bg-[length:28px_28px] will-change-transform"
          style={{ width: CANVAS.w, height: CANVAS.h, transform }}
        >
          <svg className="pointer-events-none absolute inset-0" width={CANVAS.w} height={CANVAS.h}>
            {CHAPTERS.slice(0, -1).map((c, i) => (
              <Connector key={c.id} from={c} to={CHAPTERS[i + 1]} progress={scrollYProgress} range={[AT[i] + HOLD * 0.5, AT[i + 1] - HOLD * 0.5]} />
            ))}
          </svg>
          {CHAPTERS.map((c, i) => (
            <FrameBox key={c.id} c={c} i={i} seen={seenUpTo >= i} active={active === i} />
          ))}
          <DanielCursor progress={scrollYProgress} scale={counterScale} active={active} />
        </motion.div>

        {/* layers panel */}
        <nav aria-label="Chapters" className="absolute left-6 top-1/2 hidden w-[210px] -translate-y-1/2 rounded-[16px] border border-line bg-white/90 p-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.15)] backdrop-blur lg:block">
          <p className="px-3 pb-2 pt-2 font-gmono text-[10px] tracking-[0.06em] text-hint">LAYERS · daniel.fig</p>
          {CHAPTERS.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => jump(i)}
              className={`relative flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors duration-300 ${
                active === i ? 'text-text' : 'text-sub hover:bg-tile'
              }`}
            >
              {active === i && <motion.span layoutId="layer-active" className="absolute inset-0 rounded-[10px] bg-[#e5f3ff]" transition={{ duration: dur.base, ease }} />}
              <span className={`relative font-gmono text-[12px] ${active === i ? 'text-select' : 'text-hint'}`}>#</span>
              <span className="relative">{c.name}</span>
            </button>
          ))}
        </nav>

        {/* bottom toolbar */}
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-white/95 p-1.5 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.2)] backdrop-blur">
          <button
            type="button"
            aria-label="Previous chapter"
            disabled={active === 0}
            onClick={() => jump(active - 1)}
            className="grid size-9 place-items-center rounded-full text-[15px] text-text transition-colors hover:bg-tile disabled:opacity-30"
          >
            ←
          </button>
          <div className="min-w-[180px] px-2 text-center font-gmono text-[12px] leading-[normal]">
            <span className="text-hint">{String(active + 1).padStart(2, '0')}/{String(N).padStart(2, '0')}</span>
            <AnimatePresence mode="wait">
              <motion.span key={active} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: dur.fast }} className="ml-2 inline-block text-text">
                {CHAPTERS[active].name}
              </motion.span>
            </AnimatePresence>
          </div>
          <button
            type="button"
            aria-label="Next chapter"
            disabled={active === N - 1}
            onClick={() => jump(active + 1)}
            className="grid size-9 place-items-center rounded-full text-[15px] text-text transition-colors hover:bg-tile disabled:opacity-30"
          >
            →
          </button>
          <span className="mx-1 h-5 w-px bg-line" />
          <motion.span className="w-[52px] text-center font-gmono text-[12px] tabular-nums text-sub">{zoomLabel}</motion.span>
        </div>

        {/* scroll hint, only at the very start */}
        <motion.p
          aria-hidden
          className="absolute bottom-24 left-1/2 -translate-x-1/2 font-gmono text-[11px] tracking-[0.06em] text-hint"
          animate={{ opacity: active === 0 ? [0.4, 1, 0.4] : 0 }}
          transition={{ duration: 2, repeat: active === 0 ? Infinity : 0 }}
        >
          SCROLL TO MOVE THE CAMERA ↓
        </motion.p>

        <YouCursor x={px} y={py} visible={pointer} />
      </div>
    </section>
  );
}
