import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { dur, ease, fadeUp, stagger } from '../../lib/motion';
import { Caption, SectionHead, container } from './ui';
import g1 from '../../assets/v2/as_g1.webp';
import g2 from '../../assets/v2/as_g2.webp';
import g3 from '../../assets/v2/as_g3.webp';
import g4 from '../../assets/v2/as_g4.webp';
import r1 from '../../assets/v2/as_r1.webp';
import r2 from '../../assets/v2/as_r2.webp';
import r3 from '../../assets/v2/as_r3.webp';
import r4 from '../../assets/v2/as_r4.webp';
import v1 from '../../assets/v2/as_v1.webp';
import v2 from '../../assets/v2/as_v2.webp';
import v3 from '../../assets/v2/as_v3.webp';
import v4 from '../../assets/v2/as_v4.webp';

const GROUPS = [
  { name: 'Gadar', shots: [g1, g2, g3, g4] },
  { name: 'Reva', shots: [r1, r2, r3, r4] },
  { name: 'Vanta', shots: [v1, v2, v3, v4] },
];

/** Gap between product groups; also used after the last group so the loop seam is invisible. */
const GROUP_GAP = 48;
/** Auto-scroll speed in px per second. */
const SPEED = 40;

/** Lines the strip up with the 1248px content column while letting it bleed off both edges. */
const gutter = 'max(24px, calc((100vw - 1248px) / 2))';

function ShotSet({ copy }: { copy: number }) {
  return (
    <div className="flex shrink-0" aria-hidden={copy > 0 || undefined}>
      {GROUPS.map((g, gi) => (
        <div key={g.name} className="flex shrink-0 flex-col gap-7" style={{ marginRight: GROUP_GAP }}>
          <div className="flex gap-5">
            {g.shots.map((src, i) => (
              <motion.div key={src} variants={fadeUp} className="shrink-0">
                <img
                  src={src}
                  alt={copy === 0 ? `${g.name} App Store screenshot ${i + 1}` : ''}
                  width={232}
                  height={503}
                  loading="lazy"
                  draggable={false}
                  className="h-[420px] w-auto select-none rounded-[20px] object-cover transition-transform duration-300 ease-soft hover:-translate-y-1 sm:h-[503px] sm:w-[232px] sm:rounded-[22px]"
                />
              </motion.div>
            ))}
          </div>
          <Caption num={`0${gi + 1}`} className="pl-1">
            {g.name}
          </Caption>
        </div>
      ))}
    </div>
  );
}

/**
 * Endless strip of store screenshots: drifts left on its own, pauses on hover, and can be
 * dragged (mouse or touch) with a little momentum. Two copies of the set make the loop seamless.
 */
export function AppStore() {
  const reduce = useReducedMotion();
  const setRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const setW = useRef(0);
  const [hover, setHover] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);
  const drag = useRef<{ last: number; t: number; v: number } | null>(null);
  const velocity = useRef(0);

  useLayoutEffect(() => {
    const el = setRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => (setW.current = el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** Keeps x within (-setWidth, 0] so the second copy always fills in behind the first. */
  const wrap = (v: number) => {
    const w = setW.current;
    if (!w) return v;
    const m = ((v % w) + w) % w; // 0..w
    return m === 0 ? 0 : m - w;
  };

  useAnimationFrame((_, delta) => {
    if (drag.current) return;
    const dt = Math.min(delta, 64) / 1000;
    let v = x.get();
    if (Math.abs(velocity.current) > 5) {
      // momentum after a drag, decaying
      v += velocity.current * dt;
      velocity.current *= Math.pow(0.04, dt);
    } else {
      velocity.current = 0;
      if (!hover && !reduce) v -= SPEED * dt;
    }
    x.set(wrap(v));
  });

  const down = (e: PointerEvent<HTMLDivElement>) => {
    setTouched(true);
    setDragging(true);
    drag.current = { last: e.clientX, t: performance.now(), v: 0 };
    velocity.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const now = performance.now();
    const dx = e.clientX - d.last;
    d.v = (dx / Math.max(now - d.t, 1)) * 1000;
    d.last = e.clientX;
    d.t = now;
    x.set(wrap(x.get() + dx));
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    // ignore a stale velocity if the pointer paused before letting go
    velocity.current = performance.now() - d.t > 80 ? 0 : Math.max(-3000, Math.min(3000, d.v));
    drag.current = null;
    setDragging(false);
  };

  return (
    <section className="pb-[97px]">
      <div className={container}>
        <SectionHead
          rule={false}
          num="05"
          label="App Store screenshots"
          size="md"
          title="The first thing people see."
          desc="Store screenshots get about two seconds of attention. Each one carries one idea, written as a headline."
        />
      </div>

      <motion.div
        className="mt-[52px] overflow-hidden pb-1 pt-2 sm:mt-[95px]"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
        role="region"
        aria-label="App Store screenshots, drag sideways to browse"
      >
        <motion.div
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
          onPointerLeave={() => setHover(false)}
          className={`flex w-max touch-pan-y ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          style={{ x, paddingLeft: gutter }}
        >
          <div ref={setRef} className="flex shrink-0">
            <ShotSet copy={0} />
          </div>
          <ShotSet copy={1} />
        </motion.div>
      </motion.div>

      <div className={`${container} -mt-[15px] flex justify-end`}>
        <motion.p
          aria-hidden
          className="whitespace-pre font-gmono text-[11px] leading-[normal] tracking-[0.04em] text-hint"
          animate={{ opacity: touched ? 0 : 1 }}
          transition={{ duration: dur.base, ease }}
        >
          {'DRAG  →'}
        </motion.p>
      </div>
    </section>
  );
}
