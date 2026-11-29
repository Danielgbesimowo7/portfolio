import { AnimatePresence, motion, useReducedMotion, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { dur, ease } from '../../lib/motion';
import { screen } from '../../lib/screens';
import portrait3 from '../../assets/v2/portrait-3.webp';
import portrait2 from '../../assets/v2/portrait-2.webp';
import style4 from '../../assets/v2/life/style-4.webp';
import cursorIcon from '../../assets/v2/cursor.svg';

/* ── In orbit ─────────────────────────────────────────────────────────────
 * The portrait stands at the centre and the products circle it on a tilted ring, like Saturn.
 * It's real 3D depth: phones on the far side pass behind the photo and are hidden by it, then
 * come round the sides. The near side of the ring swings past below the chin, so the face is
 * never covered. The orbit line itself also disappears behind the portrait.
 *
 * Hover a phone to stop the ring and see which product it is. Drag to spin it, and scrolling
 * gives it a push. Daniel's cursor rests on the photo's background and clicks to change it.
 * Depth comes from translateZ (for occlusion) with orthographic projection, so phones and the
 * drawn orbit line stay exactly on the same ellipse. Scale handles the sense of distance.
 */

const PRODUCTS = {
  gadar: { name: 'Gadar', kind: 'Social planning', color: '#ff5a43' },
  reva: { name: 'Reva', kind: 'Creator analytics', color: '#3d7bff' },
  vanta: { name: 'Vanta', kind: 'Fintech', color: '#27a936' },
} as const;
type Slug = keyof typeof PRODUCTS;

const PHONES: { slug: Slug; shot: string }[] = [
  { slug: 'gadar', shot: 'g_home' },
  { slug: 'reva', shot: 'r_home' },
  { slug: 'vanta', shot: 'v_home' },
  { slug: 'gadar', shot: 'g_explore' },
  { slug: 'reva', shot: 'r_growth' },
  { slug: 'vanta', shot: 'v_exchange' },
  { slug: 'gadar', shot: 'g_vote' },
  { slug: 'reva', shot: 'r_audience' },
  { slug: 'vanta', shot: 'v_split' },
];
const N = PHONES.length;
const STEP = (Math.PI * 2) / N;
const CRUISE = 0.17; // rad/s, a lap every ~37s

/** Daniel's cursor cycles through these; in all three the face is central and the top-left is background */
const PHOTOS = [
  { src: portrait3, alt: 'Daniel Gbesimowo in a black shirt' },
  { src: portrait2, alt: 'Daniel Gbesimowo outdoors in Lagos' },
  { src: style4, alt: 'Daniel Gbesimowo in profile' },
];
const CLICK_MS = 4200;

type Geo = { W: number; H: number; rx: number; ry: number; y0: number; card: number };

/** sizes for the available width: phones must clear the photo at the sides, where they cross its plane */
function geometry(colW: number, vw: number): Geo {
  const desktop = vw >= 1024;
  const card = desktop ? 66 : 52;
  const W = desktop ? 380 : Math.max(220, Math.min(290, vw - 120));
  const H = W * 1.25;
  const minRx = W / 2 + card / 2 + 10;
  const rx = desktop ? Math.min(W * 0.8, colW / 2 + 80) : Math.max(minRx, Math.min(W * 0.78, vw / 2 - card / 2 - 6));
  // the near side of the ring passes just below the chin (~87% down the photo)
  return { W, H, rx, ry: H * 0.2, y0: H * 0.84, card };
}

export function HeroOrbit({ mx, my }: { mx: MotionValue<number>; my: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const phoneRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const heldRef = useRef<number | null>(null);
  const frontRef = useRef(0);
  const [held, setHeld] = useState<number | null>(null);
  const [front, setFront] = useState(0);
  const [geo, setGeo] = useState<Geo>(() => geometry(460, 1440));
  const [photo, setPhoto] = useState(0);
  const [press, setPress] = useState(false);
  const [ripple, setRipple] = useState(0);
  const draggedRef = useRef(false);

  // Daniel's cursor clicks the photo to bring up the next one
  const next = () => {
    setPress(true);
    setRipple((n) => n + 1);
    window.setTimeout(() => {
      setPress(false);
      setPhoto((n) => (n + 1) % PHOTOS.length);
    }, 140);
  };
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(next, CLICK_MS);
    return () => clearInterval(id);
  }, [reduce, photo]);

  const hold = (i: number | null) => {
    heldRef.current = i;
    setHeld(i);
  };

  // portrait and ring drift a touch with the mouse
  const sx = useTransform(mx, [-1, 1], [-8, 8]);
  const sy = useTransform(my, [-1, 1], [-5, 5]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let g = geometry(wrap.clientWidth, window.innerWidth);
    const measure = () => {
      g = geometry(wrap.clientWidth, window.innerWidth);
      setGeo(g);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);

    let angle = 0.35;
    let speed = reduce ? 0 : CRUISE;
    let fling = 0;
    let raf = 0;
    let last = performance.now();
    let visible = true;

    // drag to spin
    let dragging = false;
    let moved = 0;
    let lastX = 0;
    const down = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx);
      angle += dx / g.rx;
      fling = (dx / g.rx) * 60;
    };
    const up = () => {
      dragging = false;
    };
    // a drag shouldn't count as a click on the phone it started on
    const click = () => {
      draggedRef.current = moved > 6;
    };
    // with a mouse the ring can be dragged and nudged by scrolling; on touch it just cruises,
    // since both made it skid while the visitor scrolled past
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine) wrap.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    wrap.addEventListener('click', click, true);

    // scrolling nudges the ring
    let lastY = window.scrollY;
    const scroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (!reduce) fling += Math.max(-1.5, Math.min(1.5, dy * 0.01));
    };
    if (fine) window.addEventListener('scroll', scroll, { passive: true });

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const h = heldRef.current;
      const target = h !== null || reduce ? 0 : CRUISE;
      speed += (target - speed) * Math.min(1, dt * (h !== null ? 9 : 1.4));
      if (!dragging) {
        angle += (speed + (h !== null ? 0 : fling)) * dt;
        fling *= Math.pow(0.06, dt);
      }

      let best = 0;
      let bestC = -2;
      for (let i = 0; i < N; i++) {
        const el = phoneRefs.current[i];
        if (!el) continue;
        const t = angle + i * STEP;
        const s = Math.sin(t);
        const c = Math.cos(t); // 1 = nearest you, -1 = behind the portrait
        if (c > bestC) {
          bestC = c;
          best = i;
        }
        const x = s * g.rx;
        const y = g.y0 + c * g.ry;
        const z = c * 200;
        const near = (c + 1) / 2;
        const scale = (0.74 + 0.26 * near) * (h === i ? 1.12 : 1);
        el.style.transform = `translate3d(${(x - g.card / 2).toFixed(1)}px, ${(y - g.card * 1.08).toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`;
        el.style.opacity = (h !== null && h !== i ? 0.45 : 0.55 + 0.45 * near).toFixed(3);
      }
      if (best !== frontRef.current) {
        frontRef.current = best;
        setFront(best);
      }
      if (visible) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      wrap.removeEventListener('click', click, true);
      window.removeEventListener('scroll', scroll);
    };
  }, [reduce]);

  const { W, H, rx, ry, y0, card } = geo;
  const focus = PHONES[held ?? front];
  const product = PRODUCTS[focus.slug];
  const stageH = y0 + ry + card * 1.2;
  // the orbit line, split so the far half sits behind the portrait and the near half in front
  const arc = (sweep: 0 | 1) => `M ${-rx} ${y0} A ${rx} ${ry} 0 0 ${sweep} ${rx} ${y0}`;

  return (
    <div ref={wrapRef} className="relative mx-auto w-full select-none lg:mt-[40px]">
      <motion.div className="relative mx-auto" style={{ width: W, height: stageH, x: sx, y: sy }}>
        {/* the 3D scene: portrait at z = 0, phones in front of and behind it */}
        <div className="absolute left-1/2 top-0 [@media(pointer:fine)]:cursor-grab [@media(pointer:fine)]:active:cursor-grabbing" style={{ transformStyle: 'preserve-3d' }}>
          <svg aria-hidden className="pointer-events-none absolute overflow-visible" style={{ transform: 'translateZ(-2px)' }} width={1} height={1}>
            <path d={arc(1)} fill="none" stroke="#d9d9d6" strokeWidth={1} strokeDasharray="3 7" />
          </svg>

          {/* portrait */}
          <motion.div
            className="absolute top-0"
            style={{ left: -W / 2, width: W, height: H }}
            initial={{ opacity: 0, y: reduce ? 0 : 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: dur.slow, ease, delay: 0.15 }}
          >
            <button
              type="button"
              aria-label="Show another photo"
              onClick={() => !draggedRef.current && next()}
              className="relative block size-full cursor-pointer overflow-hidden rounded-[28px] bg-tile shadow-[0_40px_80px_-40px_rgba(0,0,0,0.45)]"
            >
              {PHOTOS.map((ph, n) => (
                <motion.img
                  key={ph.src}
                  src={ph.src}
                  alt={n === photo ? ph.alt : ''}
                  aria-hidden={n !== photo}
                  draggable={false}
                  className="absolute inset-0 size-full object-cover"
                  initial={false}
                  animate={{ opacity: n === photo ? 1 : 0, scale: n === photo ? 1 : 1.04 }}
                  transition={{ duration: 0.9, ease }}
                />
              ))}
            </button>

            {/* Daniel's cursor, resting on the background in the top-left */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute left-[13%] top-[11%]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <AnimatePresence>
                {ripple > 0 && (
                  <motion.span
                    key={ripple}
                    className="absolute -left-4 -top-4 size-8 rounded-full border-2 border-brand"
                    initial={{ scale: 0.3, opacity: 0.9 }}
                    animate={{ scale: 1.5, opacity: 0 }}
                    transition={{ duration: 0.6, ease }}
                  />
                )}
              </AnimatePresence>
              <motion.div className="origin-[2px_2px]" animate={{ scale: press ? 0.82 : 1 }} transition={{ duration: 0.1 }}>
                <img src={cursorIcon} alt="" width={22} height={24} className="-ml-0.5 -mt-0.5 block drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)]" />
                <span className="absolute left-[18px] top-6 whitespace-nowrap rounded-full bg-brand px-2.5 py-1 text-[12px] font-medium leading-[normal] text-white">Daniel</span>
              </motion.div>
            </motion.div>
            {/* selection frame, as in Figma */}
            <motion.div aria-hidden className="pointer-events-none absolute -inset-1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: dur.base, delay: 0.8 }}>
              <span className="absolute inset-0 rounded-[2px] border-[1.5px] border-select" />
              {['-left-[5px] -top-[5px]', '-right-[5px] -top-[5px]', '-bottom-[5px] -left-[5px]', '-bottom-[5px] -right-[5px]'].map((pos) => (
                <span key={pos} className={`absolute size-2.5 border-[1.5px] border-select bg-white ${pos}`} />
              ))}
            </motion.div>
          </motion.div>

          <svg aria-hidden className="pointer-events-none absolute overflow-visible" style={{ transform: 'translateZ(2px)' }} width={1} height={1}>
            <path d={arc(0)} fill="none" stroke="#cfcfcb" strokeWidth={1} strokeDasharray="3 7" />
          </svg>

          {/* the phones */}
          {PHONES.map((ph, i) => {
            const pr = PRODUCTS[ph.slug];
            return (
              <span
                key={ph.shot}
                ref={(el) => {
                  phoneRefs.current[i] = el;
                }}
                role="img"
                tabIndex={0}
                aria-label={`${pr.name}, ${pr.kind}`}
                onPointerEnter={(e) => e.pointerType === 'mouse' && hold(i)}
                onPointerLeave={() => hold(null)}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && hold(i)}
                onBlur={() => hold(null)}
                className="absolute left-0 top-0 block outline-none"
                style={{ width: card, transformOrigin: '50% 92%', willChange: 'transform' }}
              >
                <span
                  className="block overflow-hidden rounded-[12px] border-[3px] border-[#111] bg-[#111] transition-shadow duration-300"
                  style={{
                    aspectRatio: '9 / 19.5',
                    boxShadow: held === i ? '0 22px 34px -14px rgba(0,0,0,0.5)' : '0 14px 24px -14px rgba(0,0,0,0.45)',
                  }}
                >
                  <img src={screen(ph.shot)} alt="" draggable={false} className="block size-full rounded-[9px] object-cover object-top" />
                </span>
              </span>
            );
          })}
        </div>
      </motion.div>

      {/* what's passing in front (or held) */}
      <div className="mt-2 flex items-center justify-center gap-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={focus.slug}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: dur.fast, ease }}
          >
            <p className="flex items-center gap-2 text-[14px] font-medium leading-[normal] text-text">
              <span className="size-2 rounded-full" style={{ backgroundColor: product.color }} />
              {product.name}
              <span className="font-normal text-sub">{product.kind}</span>
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="mt-2 text-center font-gmono text-[10px] uppercase tracking-[0.08em] text-hint">
        {reduce ? (
          'Your work, in orbit'
        ) : (
          <>
            <span className="[@media(pointer:fine)]:hidden">Tap the photo to change it</span>
            <span className="hidden [@media(pointer:fine)]:inline">Drag to spin · hover to stop · click the photo</span>
          </>
        )}
      </p>
    </div>
  );
}
