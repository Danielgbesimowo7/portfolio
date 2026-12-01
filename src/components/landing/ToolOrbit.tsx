import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { siTypescript, siVercel } from '../../lib/brandIcons';
import chatgptLogo from '../../assets/tools/chatgpt.svg';
import claudeLogo from '../../assets/tools/claude.svg';
import codexLogo from '../../assets/tools/codex.svg';
import figmaLogo from '../../assets/tools/figma.svg';
import githubLogo from '../../assets/tools/github.svg';
import notionLogo from '../../assets/tools/notion.svg';
import reactLogo from '../../assets/tools/react.svg';
import tailwindLogo from '../../assets/tools/tailwind.svg';
import { ease } from '../../lib/motion';

/* ── The toolbelt as a 3D ring ──────────────────────────────────────────────
 * Real CSS 3D: ten cards stand on a ring, seen slightly from above, and the whole ring turns
 * slowly. Cards facing away show a plain back, and depth fades the far side. Hovering a card
 * brakes the ring, steps that card out toward you, and slides its name in underneath.
 * You can drag to spin. Only the ring's rotation and each card's opacity are written per frame.
 */

type Tool = { name: string; src?: string; path?: string; fill?: string; invert?: boolean; scale?: number };

const TOOLS: Tool[] = [
  { name: 'Figma', src: figmaLogo },
  { name: 'Claude', src: claudeLogo },
  { name: 'ChatGPT', src: chatgptLogo },
  { name: 'Codex', src: codexLogo, invert: true },
  { name: 'Notion', src: notionLogo },
  { name: 'GitHub', src: githubLogo, scale: 0.9 },
  { name: 'Vercel', path: siVercel.path, fill: '#000000', scale: 0.78 },
  { name: 'React', src: reactLogo },
  { name: 'TypeScript', path: siTypescript.path, fill: '#3178C6', scale: 0.82 },
  { name: 'Tailwind CSS', src: tailwindLogo, scale: 1.1 },
];

const N = TOOLS.length;
const STEP = 360 / N;
const CRUISE = 9; // deg/s, a lap every 40s
const TILT = -9; // deg, looking slightly down onto the ring
const PERSPECTIVE = 1100;

function Mark({ tool, size }: { tool: Tool; size: number }) {
  const s = size * (tool.scale ?? 1);
  if (tool.src)
    return (
      <img
        src={tool.src}
        alt=""
        draggable={false}
        className="block object-contain"
        style={{ width: s, height: s, filter: tool.invert ? 'invert(1)' : undefined }}
      />
    );
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden style={{ fill: tool.fill }}>
      <path d={tool.path} />
    </svg>
  );
}

export function ToolOrbit() {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeRef = useRef<number | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [card, setCard] = useState(172);

  const pick = (i: number | null) => {
    activeRef.current = i;
    setActive(i);
  };

  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    if (!stage || !ring) return;

    let c = 172;
    let R = 0;
    const measure = () => {
      c = Math.round(Math.max(92, Math.min(172, stage.clientWidth / 5.2)));
      R = (c * 1.3) / (2 * Math.tan(Math.PI / N));
      setCard(c);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    let spin = 0;
    let speed = reduce ? 0 : CRUISE;
    let raf = 0;
    let last = performance.now();
    let visible = true;

    let dragging = false;
    let lastX = 0;
    let fling = 0;
    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      fling = 0;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const d = (e.clientX - lastX) * 0.28;
      lastX = e.clientX;
      spin += d;
      fling = d * 60;
    };
    const up = () => {
      dragging = false;
    };
    stage.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const held = activeRef.current;
      const target = held !== null || reduce ? 0 : CRUISE;
      speed += (target - speed) * Math.min(1, dt * (held !== null ? 8 : 1.5));
      if (!dragging) {
        spin += (speed + fling) * dt;
        fling *= Math.pow(0.05, dt);
      }

      ring.style.transform = `translateZ(${(-R).toFixed(1)}px) rotateX(${TILT}deg) rotateY(${(-spin).toFixed(2)}deg)`;
      for (let i = 0; i < N; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        el.style.transform = `rotateY(${i * STEP}deg) translateZ(${R.toFixed(1)}px)`;
        const front = Math.cos(((i * STEP - spin) * Math.PI) / 180); // 1 facing you, -1 behind
        const dim = held !== null && held !== i ? 0.5 : 1;
        // opacity on a preserve-3d parent would flatten the ring, so the faces read it from a variable
        el.style.setProperty('--o', ((0.3 + 0.7 * ((front + 1) / 2) ** 1.4) * dim).toFixed(3));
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
    io.observe(stage);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      stage.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [reduce]);

  const h = Math.round(card * 1.18);
  const tool = active !== null ? TOOLS[active] : null;

  return (
    <div>
      <div
        ref={stageRef}
        role="list"
        aria-label="Tools I use"
        className="relative w-full cursor-grab touch-pan-y select-none overflow-x-clip active:cursor-grabbing"
        style={{ height: h * 1.7, perspective: PERSPECTIVE, perspectiveOrigin: '50% 30%' }}
      >
        <div ref={ringRef} className="absolute left-1/2 top-1/2" style={{ transformStyle: 'preserve-3d' }}>
          {TOOLS.map((t, i) => (
            <div
              key={t.name}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="absolute"
              style={{ width: card, height: h, left: -card / 2, top: -h / 2, transformStyle: 'preserve-3d' }}
            >
              <div
                className="relative h-full w-full transition-transform duration-500 ease-soft"
                style={{ transformStyle: 'preserve-3d', transform: active === i ? 'translateZ(42px) translateY(-8px)' : 'none' }}
              >
                {/* front */}
                <div
                  role="listitem"
                  tabIndex={0}
                  aria-label={t.name}
                  onPointerEnter={(e) => e.pointerType !== 'touch' && pick(i)}
                  onPointerLeave={() => pick(null)}
                  onPointerDown={(e) => e.pointerType === 'touch' && pick(activeRef.current === i ? null : i)}
                  onFocus={() => pick(i)}
                  onBlur={() => pick(null)}
                  className={`absolute inset-0 grid place-items-center rounded-[26px] border bg-white opacity-(--o) outline-none transition-[box-shadow,border-color] duration-500 ease-soft [backface-visibility:hidden] ${
                    active === i ? 'border-text/15 shadow-[0_24px_40px_-24px_rgba(0,0,0,0.3)]' : 'border-line'
                  }`}
                >
                  <Mark tool={t} size={card * 0.4} />
                </div>
                {/* back */}
                <div aria-hidden className="absolute inset-0 rounded-[26px] border border-line bg-tile opacity-(--o) [backface-visibility:hidden] [transform:rotateY(180deg)]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* the name, sliding up out of a mask */}
      <div className="relative -mt-2 flex h-[44px] items-center justify-center overflow-hidden" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          {tool ? (
            <motion.p
              key={tool.name}
              className="flex text-[30px] font-semibold leading-none tracking-[-0.03em] text-text"
              initial="hidden"
              animate="show"
              exit="exit"
              variants={{ show: { transition: { staggerChildren: 0.022 } }, exit: { transition: { staggerChildren: 0.01 } } }}
            >
              {[...tool.name].map((ch, i) => (
                <motion.span
                  key={i}
                  className="inline-block whitespace-pre"
                  variants={{
                    hidden: { y: '110%' },
                    show: { y: '0%', transition: { duration: 0.42, ease } },
                    exit: { y: '-110%', transition: { duration: 0.22, ease } },
                  }}
                >
                  {ch}
                </motion.span>
              ))}
            </motion.p>
          ) : (
            <motion.p
              key="idle"
              className="font-gmono text-[11px] uppercase tracking-[0.06em] text-hint"
              initial={{ y: '120%' }}
              animate={{ y: '0%', transition: { duration: 0.35, ease } }}
              exit={{ y: '-120%', transition: { duration: 0.2, ease } }}
            >
              Hover a tool
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
