import Matter from 'matter-js';
import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

/* ── A tray of crafts you can play with ───────────────────────────────────
 * The pills drop into the tray when the frame is first seen, then behave like real objects:
 * grab one and throw it, stack them, knock them over. Physics is matter-js; each frame the
 * real DOM pills are moved to match their bodies, so text stays crisp and selectable by
 * screen readers.
 *
 * Dragging uses our own pointer handling (a spring between pointer and pill) rather than
 * matter's mouse helper, which blocks page scrolling on phones. Pills allow vertical panning,
 * so a vertical swipe still scrolls the page; a tap flicks the pill into the air.
 * The About canvas scales this frame, so pointer positions are converted to tray units.
 */

const PILLS: { label: string; tone: 'dark' | 'light' | 'brand' }[] = [
  { label: 'Prototyping', tone: 'brand' },
  { label: 'Product strategy', tone: 'dark' },
  { label: 'User research', tone: 'light' },
  { label: 'User flows', tone: 'light' },
  { label: 'Interaction design', tone: 'dark' },
  { label: 'Design systems', tone: 'brand' },
  { label: 'Wireframing', tone: 'light' },
  { label: 'Motion', tone: 'dark' },
  { label: 'Usability testing', tone: 'light' },
  { label: 'Accessibility', tone: 'light' },
  { label: 'React & TypeScript', tone: 'dark' },
  { label: 'Shipping', tone: 'brand' },
];

const TONE = {
  dark: 'bg-text text-white border-text',
  light: 'bg-white text-text border-line',
  brand: 'bg-brand text-white border-brand',
} as const;

const WALL = 400;

export function PillPlayground({ seen }: { seen: boolean }) {
  const reduce = useReducedMotion();
  const trayRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    const tray = trayRef.current;
    if (!tray || reduce || !seen) return;
    const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;

    const engine = Engine.create({ enableSleeping: true });
    engine.gravity.y = 1.1;
    let W = tray.offsetWidth;
    let H = tray.offsetHeight;

    // walls: floor, sides, and a ceiling well above the tray so thrown pills come back down
    const floor = Bodies.rectangle(W / 2, H + WALL / 2, W * 3, WALL, { isStatic: true });
    const left = Bodies.rectangle(-WALL / 2, H / 2 - 600, WALL, H * 2 + 1600, { isStatic: true });
    const right = Bodies.rectangle(W + WALL / 2, H / 2 - 600, WALL, H * 2 + 1600, { isStatic: true });
    const ceiling = Bodies.rectangle(W / 2, -900 - WALL / 2, W * 3, WALL, { isStatic: true });
    Composite.add(engine.world, [floor, left, right, ceiling]);

    // one body per pill, dropped from above the tray in a loose shower
    const bodies = pillRefs.current.map((el, i) => {
      const w = el?.offsetWidth ?? 120;
      const h = el?.offsetHeight ?? 40;
      const b = Bodies.rectangle(
        w / 2 + ((i * 97) % Math.max(1, W - w)),
        -80 - i * 55,
        w,
        h,
        { chamfer: { radius: h / 2 }, restitution: 0.35, friction: 0.4, frictionAir: 0.012, density: 0.002, angle: ((i % 5) - 2) * 0.18 },
      );
      return { b, w, h };
    });
    Composite.add(engine.world, bodies.map((x) => x.b));

    const keepInside = () => {
      W = tray.offsetWidth;
      H = tray.offsetHeight;
      Body.setPosition(floor, { x: W / 2, y: H + WALL / 2 });
      Body.setPosition(right, { x: W + WALL / 2, y: H / 2 - 600 });
      Body.setPosition(ceiling, { x: W / 2, y: -900 - WALL / 2 });
      bodies.forEach(({ b }) => Sleeping.set(b, false));
    };
    const ro = new ResizeObserver(keepInside);
    ro.observe(tray);

    /* ── dragging ── */
    let grab: { c: Matter.Constraint; id: number; x0: number; y0: number; t0: number; i: number } | null = null;
    const local = (e: PointerEvent) => {
      const r = tray.getBoundingClientRect();
      const k = r.width / tray.offsetWidth || 1; // the About canvas scales this frame
      return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
    };
    const down = (i: number) => (e: PointerEvent) => {
      if (grab) return;
      const p = local(e);
      const { b } = bodies[i];
      Sleeping.set(b, false);
      const c = Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, stiffness: 0.12, damping: 0.08, length: 0 });
      Composite.add(engine.world, c);
      grab = { c, id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), i };
      setPlayed(true);
    };
    const move = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      grab.c.pointA = local(e);
    };
    const release = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      Composite.remove(engine.world, grab.c);
      const tap = Math.hypot(e.clientX - grab.x0, e.clientY - grab.y0) < 6 && performance.now() - grab.t0 < 350;
      if (tap && e.type === 'pointerup') {
        // a tap flicks the pill into the air
        const { b } = bodies[grab.i];
        Body.setVelocity(b, { x: (Math.random() - 0.5) * 8, y: -14 - Math.random() * 6 });
        Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.4);
      }
      grab = null;
    };
    const els = [...pillRefs.current];
    const downs = els.map((el, i) => {
      const h = down(i);
      el?.addEventListener('pointerdown', h);
      return h;
    });
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);

    /* ── loop: step the world and move the DOM pills to match ──
     * The loop never stops; it just skips the physics while the tray is off screen. Checking the
     * tray's position directly is more reliable than pausing and waiting to be woken up, which
     * could miss its cue and leave the pills frozen above the tray on phones. */
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let tick = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(1000 / 60, now - last);
      last = now;
      if (tick++ % 10 === 0) {
        const r = tray.getBoundingClientRect();
        visible = r.bottom > -100 && r.top < window.innerHeight + 100 && r.width > 0;
      }
      if (!visible) return;
      Engine.update(engine, dt);
      bodies.forEach(({ b, w, h }, i) => {
        const el = pillRefs.current[i];
        if (!el) return;
        el.style.transform = `translate(${(b.position.x - w / 2).toFixed(1)}px, ${(b.position.y - h / 2).toFixed(1)}px) rotate(${b.angle.toFixed(3)}rad)`;
      });
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      els.forEach((el, i) => el?.removeEventListener('pointerdown', downs[i]));
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, [reduce, seen]);

  // without motion, the pills simply sit in a wrapped row
  if (reduce) {
    return (
      <div className="flex flex-wrap gap-2">
        {PILLS.map((p) => (
          <span key={p.label} className={`rounded-full border px-4 py-2 text-[13px] font-medium @[600px]:text-[16px] ${TONE[p.tone]}`}>
            {p.label}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between font-gmono text-[10px] tracking-[0.06em] text-hint @[600px]:text-[12px]">
        <span>WHAT I BRING · PICK THEM UP</span>
        <span className={`transition-opacity duration-500 ${played ? 'opacity-0' : 'opacity-100'}`}>DRAG · THROW · TAP</span>
      </div>
      <div
        ref={trayRef}
        aria-label="The crafts I bring to a product"
        role="list"
        className="relative mt-3 h-[260px] overflow-hidden rounded-[18px] border border-line bg-[#fbfbfa] @[600px]:h-[230px]"
      >
        {PILLS.map((p, i) => (
          <button
            key={p.label}
            type="button"
            role="listitem"
            ref={(el) => {
              pillRefs.current[i] = el;
            }}
            className={`absolute left-0 top-0 cursor-grab touch-pan-y select-none whitespace-nowrap rounded-full border px-4 py-2 text-[13px] font-medium leading-[normal] shadow-[0_6px_14px_-8px_rgba(0,0,0,0.35)] will-change-transform active:cursor-grabbing @[600px]:px-5 @[600px]:py-2.5 @[600px]:text-[16px] ${TONE[p.tone]}`}
            style={{ transform: 'translate(-9999px, -9999px)' }}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
