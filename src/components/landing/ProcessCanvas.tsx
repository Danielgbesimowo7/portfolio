import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

/* ── The process, as one living piece ─────────────────────────────────────
 * A single field of dots that evolves with the stage, drawn on canvas in a 640 × 400 space:
 *   0 Frame   noise everywhere; a selection box closes in on what matters, its size label
 *             counting down as it goes
 *   1 Design  the dots snap into a dot-matrix layout on a grid, with redlines
 *   2 Build   the dots dissolve into solid components; a cursor clicks the button and it works
 *   3 Ship    the screen settles, broadcasts out in rings, and the dots become a constellation
 * Every dot is a spring, so moving between stages (in any order) is one continuous motion.
 */

const W = 640;
const H = 400;
const INK = '17,17,17';
const BLUE = '#0d99ff';
const BRAND = '#f24800';
const GREEN = '#1fa35b';

type Rect = { x: number; y: number; w: number; h: number };

// the layout the dots become: a small screen of four blocks
const SCREEN: Rect = { x: 150, y: 46, w: 340, h: 308 };
const BLOCKS: Rect[] = [
  { x: 170, y: 66, w: 300, h: 26 }, // nav
  { x: 170, y: 108, w: 300, h: 110 }, // hero
  { x: 170, y: 234, w: 142, h: 100 }, // card
  { x: 328, y: 234, w: 142, h: 100 }, // card
];
const FOCUS: Rect = { x: 214, y: 128, w: 212, h: 144 };
const CENTER = { x: SCREEN.x + SCREEN.w / 2, y: SCREEN.y + SCREEN.h / 2 };

// a small seeded random, so the composition is the same every visit
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type P = { x: number; y: number; vx: number; vy: number; a: number; gx: number; gy: number; block: number; hx: number; hy: number; phase: number; ang: number; rad: number };

function makeParticles(): P[] {
  const r = rng(7);
  const pts: { x: number; y: number; block: number }[] = [];
  const GAP = 13;
  BLOCKS.forEach((b, block) => {
    for (let y = b.y + 5; y <= b.y + b.h - 4; y += GAP) for (let x = b.x + 5; x <= b.x + b.w - 4; x += GAP) pts.push({ x, y, block });
  });
  return pts.map((p, i) => {
    const hx = 36 + r() * (W - 72);
    const hy = 30 + r() * (H - 60);
    return {
      x: hx,
      y: hy,
      vx: 0,
      vy: 0,
      a: 0,
      gx: p.x,
      gy: p.y,
      block: p.block,
      hx,
      hy,
      phase: r() * Math.PI * 2,
      ang: i * 2.39996 + r() * 0.3, // golden angle, so the constellation spreads evenly
      rad: 0.45 + r() * 0.55,
    };
  });
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inside = (x: number, y: number, r: Rect) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function roundRect(ctx: CanvasRenderingContext2D, r: Rect, rad: number) {
  const k = Math.max(0, Math.min(rad, r.w / 2, r.h / 2));
  ctx.beginPath();
  ctx.moveTo(r.x + k, r.y);
  ctx.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + r.h, k);
  ctx.arcTo(r.x + r.w, r.y + r.h, r.x, r.y + r.h, k);
  ctx.arcTo(r.x, r.y + r.h, r.x, r.y, k);
  ctx.arcTo(r.x, r.y, r.x + r.w, r.y, k);
  ctx.closePath();
}

function pill(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, bg: string, fg: string, alpha: number) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '500 10px "Geist Mono", ui-monospace, monospace';
  const w = ctx.measureText(text).width + 12;
  ctx.fillStyle = bg;
  roundRect(ctx, { x: cx - w / 2, y: cy - 8, w, h: 16 }, 4);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 0.5);
  ctx.restore();
}

/** an orange redline with end ticks and its measurement */
function redline(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, label: string, t: number) {
  if (t <= 0.01) return;
  const k = easeOut(t);
  const ex = lerp(x1, x2, k);
  const ey = lerp(y1, y2, k);
  ctx.save();
  ctx.strokeStyle = BRAND;
  ctx.lineWidth = 1;
  ctx.globalAlpha = clamp(t * 2);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(ex, ey);
  const vertical = x1 === x2;
  for (const [px, py] of [
    [x1, y1],
    [ex, ey],
  ]) {
    if (vertical) {
      ctx.moveTo(px - 4, py);
      ctx.lineTo(px + 4, py);
    } else {
      ctx.moveTo(px, py - 4);
      ctx.lineTo(px, py + 4);
    }
  }
  ctx.stroke();
  ctx.restore();
  pill(ctx, label, vertical ? x1 + 16 : (x1 + x2) / 2, vertical ? (y1 + y2) / 2 : y1 - 13, BRAND, '#fff', clamp((t - 0.5) * 2));
}

function cursor(ctx: CanvasRenderingContext2D, x: number, y: number, alpha: number, press: number) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(1 - press * 0.12, 1 - press * 0.12);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 17);
  ctx.lineTo(4.6, 12.8);
  ctx.lineTo(8, 20);
  ctx.lineTo(10.6, 18.8);
  ctx.lineTo(7.3, 11.8);
  ctx.lineTo(13, 11.6);
  ctx.closePath();
  ctx.fillStyle = '#111';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

export function ProcessCanvas({ stage }: { stage: number }) {
  const reduce = !!useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ stage, prev: stage, since: 0 });

  // a new stage: remember where we came from and when
  useEffect(() => {
    const s = state.current;
    if (s.stage === stage) return;
    s.prev = s.stage;
    s.stage = stage;
    s.since = performance.now();
  }, [stage]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const parts = makeParticles();
    state.current.since = performance.now() - (reduce ? 10_000 : 0);

    // smoothed values for everything that fades or grows between stages
    const sm = { sel: 0, red: 0, scale: 1, rings: 0, live: 0, solid: [0, 0, 0, 0], cur: 0 };
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let size = { w: 0, dpr: 1 };

    const resize = () => {
      const w = el.clientWidth;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (w === size.w && dpr === size.dpr) return;
      size = { w, dpr };
      el.width = Math.round(w * dpr);
      el.height = Math.round(((w * H) / W) * dpr);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    // Checking the canvas's position directly is more reliable than an IntersectionObserver,
    // whose wake-up can be missed on phones and leave the piece frozen.
    let tick = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (tick++ % 8 === 0) {
        const r = el.getBoundingClientRect();
        visible = r.bottom > -50 && r.top < window.innerHeight + 50 && r.width > 0;
        if (r.width && Math.round(r.width) !== size.w) resize(); // e.g. it was measured while its accordion was still opening
      }
      if (!visible || !size.w) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { stage: st } = state.current;
      const T = reduce ? 10 : (now - state.current.since) / 1000; // seconds into this stage
      const time = now / 1000;
      // Build repeats its click, so the stage never settles into a still picture
      const LOOP = 4.4;
      const Tb = st === 2 && !reduce ? T % LOOP : T;
      const smooth = (v: number, target: number, k: number) => (reduce ? target : v + (target - v) * (1 - Math.exp(-dt * k)));

      sm.sel = smooth(sm.sel, st === 0 ? 1 : 0, 7);
      sm.red = smooth(sm.red, st === 1 ? 1 : 0, 7);
      sm.scale = smooth(sm.scale, st === 3 ? 0.58 : 1, 4.5);
      sm.rings = smooth(sm.rings, st === 3 ? 1 : 0, 4);
      sm.live = smooth(sm.live, st === 3 && T > 0.9 ? 1 : 0, 6);
      sm.cur = smooth(sm.cur, st === 2 && Tb > 0.6 && Tb < 3.6 ? 1 : 0, 8);
      BLOCKS.forEach((_, k) => {
        const on = st >= 2 && (st === 3 || T > 0.1 + k * 0.16);
        sm.solid[k] = smooth(sm.solid[k], on ? 1 : 0, 7);
      });

      // where the selection box is (it closes in over the first 1.6s of Frame)
      const closeIn = easeInOut(clamp((T - 0.3) / 1.6));
      const sel: Rect = {
        x: lerp(40, FOCUS.x, closeIn),
        y: lerp(32, FOCUS.y, closeIn),
        w: lerp(W - 80, FOCUS.w, closeIn),
        h: lerp(H - 64, FOCUS.h, closeIn),
      };

      /* ── particles ── */
      parts.forEach((p, i) => {
        // each dot sets off a little after the one before it, so changes ripple through
        const go = reduce || T > (i % 60) * 0.008;
        const s = go ? st : state.current.prev;
        let tx = p.hx;
        let ty = p.hy;
        let ta = 0.2;
        if (s === 0) {
          tx = p.hx + Math.sin(time * 0.5 + p.phase) * 6;
          ty = p.hy + Math.cos(time * 0.4 + p.phase) * 6;
          const inFocus = inside(p.hx, p.hy, FOCUS);
          if (inFocus) {
            tx = lerp(tx, FOCUS.x + FOCUS.w / 2, 0.18 * closeIn);
            ty = lerp(ty, FOCUS.y + FOCUS.h / 2, 0.18 * closeIn);
          }
          ta = inFocus ? lerp(0.25, 0.95, closeIn) : lerp(0.25, 0.12, closeIn);
        } else if (s === 1) {
          tx = p.gx;
          ty = p.gy;
          ta = 0.5 + 0.4 * (0.5 + 0.5 * Math.sin(time * 2.2 - (p.gx + p.gy) * 0.018));
        } else if (s === 2) {
          tx = p.gx;
          ty = p.gy;
          ta = 0.85 * (1 - sm.solid[p.block]);
        } else {
          const rx = 300 * p.rad;
          const ry = 178 * p.rad;
          tx = CENTER.x + Math.cos(p.ang) * rx + Math.sin(time * 0.3 + p.phase) * 3;
          ty = CENTER.y + Math.sin(p.ang) * ry + Math.cos(time * 0.3 + p.phase) * 3;
          ta = 0.16 + 0.22 * (0.5 + 0.5 * Math.sin(time * 1.6 + p.phase));
          // keep the middle clear for the screen
          if (Math.hypot((tx - CENTER.x) / 1.5, ty - CENTER.y) < 128) ta = 0;
        }
        if (reduce) {
          p.x = tx;
          p.y = ty;
          p.a = ta;
          return;
        }
        // a slightly underdamped spring: they arrive with a little life
        const kx = 70;
        const c = 13;
        p.vx += ((tx - p.x) * kx - p.vx * c) * dt;
        p.vy += ((ty - p.y) * kx - p.vy * c) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.a += (ta - p.a) * (1 - Math.exp(-dt * 6));
      });

      /* ── draw ── */
      const k = (size.w / W) * size.dpr;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Ship: rings broadcasting from the screen, behind everything
      if (sm.rings > 0.01) {
        for (let r = 0; r < 3; r++) {
          const ph = ((time * 0.45 + r / 3) % 1 + 1) % 1;
          ctx.beginPath();
          ctx.ellipse(CENTER.x, CENTER.y, 90 + ph * 230, (90 + ph * 230) * 0.62, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${INK},${0.12 * (1 - ph) * sm.rings})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Design: faint column guides inside the screen
      if (sm.red > 0.01) {
        ctx.fillStyle = `rgba(13,153,255,${0.055 * sm.red})`;
        const cols = 6;
        const gut = 12;
        const cw = (300 - gut * (cols - 1)) / cols;
        for (let c = 0; c < cols; c++) ctx.fillRect(170 + c * (cw + gut), SCREEN.y + 4, cw, SCREEN.h - 8);
      }

      // the screen group (outline + solid components), scaled down for Ship
      ctx.save();
      ctx.translate(CENTER.x, CENTER.y - (1 - sm.scale) * 30);
      ctx.scale(sm.scale, sm.scale);
      ctx.translate(-CENTER.x, -CENTER.y);

      const frameA = Math.max(sm.red, ...sm.solid);
      if (frameA > 0.01) {
        // the device the layout lives in
        ctx.save();
        ctx.globalAlpha = frameA;
        roundRect(ctx, SCREEN, 26);
        ctx.fillStyle = `rgba(255,255,255,${0.55 + 0.45 * Math.max(...sm.solid)})`;
        ctx.shadowColor = 'rgba(0,0,0,0.12)';
        ctx.shadowBlur = 40 * Math.max(...sm.solid);
        ctx.shadowOffsetY = 18 * Math.max(...sm.solid);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = 'rgba(0,0,0,0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      // Build: blocks condense into real components
      const press = st === 2 ? clamp(1 - Math.abs(Tb - 2.05) / 0.12) : 0;
      const clicked = st === 3 || (st === 2 && Tb > 2.05);
      sm.solid.forEach((v, b) => {
        if (v <= 0.01) return;
        const r = BLOCKS[b];
        const g = 0.96 + 0.04 * easeOut(v);
        ctx.save();
        ctx.globalAlpha = v;
        ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
        ctx.scale(g, g);
        ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
        if (b === 0) {
          for (let d = 0; d < 3; d++) {
            ctx.beginPath();
            ctx.arc(r.x + 8 + d * 10, r.y + 13, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#e2e2df';
            ctx.fill();
          }
          roundRect(ctx, { x: r.x + r.w - 64, y: r.y + 7, w: 64, h: 12 }, 6);
          ctx.fillStyle = '#ececea';
          ctx.fill();
        } else if (b === 1) {
          roundRect(ctx, r, 16);
          ctx.fillStyle = '#111';
          ctx.fill();
          roundRect(ctx, { x: r.x + 20, y: r.y + 20, w: 150, h: 12 }, 6);
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.fill();
          roundRect(ctx, { x: r.x + 20, y: r.y + 40, w: 104, h: 8 }, 4);
          ctx.fillStyle = 'rgba(255,255,255,0.32)';
          ctx.fill();
          // the button, which the cursor presses
          const bw = 76;
          const bx = r.x + 20;
          const by = r.y + 66;
          const bs = 1 - press * 0.07;
          ctx.save();
          ctx.translate(bx + bw / 2, by + 13);
          ctx.scale(bs, bs);
          roundRect(ctx, { x: -bw / 2, y: -13, w: bw, h: 26 }, 13);
          ctx.fillStyle = clicked ? BRAND : '#fff';
          ctx.fill();
          roundRect(ctx, { x: -bw / 2 + 16, y: -3, w: bw - 32, h: 6 }, 3);
          ctx.fillStyle = clicked ? 'rgba(255,255,255,0.9)' : 'rgba(17,17,17,0.75)';
          ctx.fill();
          ctx.restore();
          // the click ripple
          if (st === 2 && Tb > 2.05 && Tb < 2.8) {
            const q = (Tb - 2.05) / 0.75;
            ctx.beginPath();
            ctx.arc(bx + bw / 2, by + 13, 14 + q * 46, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(242,72,0,${0.45 * (1 - q)})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
          // a quiet sparkline, as if the hero holds content
          ctx.beginPath();
          const sx = r.x + r.w - 110;
          for (let j = 0; j <= 10; j++) {
            const yy = r.y + 82 - Math.sin(j * 0.7 + 0.6) * 10 - j * 3.2;
            if (j === 0) ctx.moveTo(sx + j * 9, yy);
            else ctx.lineTo(sx + j * 9, yy);
          }
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.stroke();
        } else {
          roundRect(ctx, r, 14);
          ctx.fillStyle = '#fff';
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.08)';
          ctx.lineWidth = 1;
          ctx.stroke();
          roundRect(ctx, { x: r.x + 14, y: r.y + 14, w: 22, h: 22 }, 7);
          ctx.fillStyle = b === 2 ? BRAND : '#111';
          ctx.fill();
          roundRect(ctx, { x: r.x + 14, y: r.y + 52, w: 84, h: 8 }, 4);
          ctx.fillStyle = 'rgba(17,17,17,0.8)';
          ctx.fill();
          roundRect(ctx, { x: r.x + 14, y: r.y + 68, w: 56, h: 6 }, 3);
          ctx.fillStyle = 'rgba(17,17,17,0.18)';
          ctx.fill();
        }
        ctx.restore();
      });
      ctx.restore();

      // the dots themselves
      for (const p of parts) {
        if (p.a <= 0.01) continue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${INK},${p.a})`;
        ctx.fill();
      }

      // Frame: the selection box closing in, with its size counting down
      if (sm.sel > 0.01) {
        ctx.save();
        ctx.globalAlpha = sm.sel;
        ctx.strokeStyle = BLUE;
        ctx.lineWidth = 1.25;
        ctx.strokeRect(sel.x, sel.y, sel.w, sel.h);
        for (const [hx, hy] of [
          [sel.x, sel.y],
          [sel.x + sel.w, sel.y],
          [sel.x, sel.y + sel.h],
          [sel.x + sel.w, sel.y + sel.h],
        ]) {
          ctx.fillStyle = '#fff';
          ctx.fillRect(hx - 3.5, hy - 3.5, 7, 7);
          ctx.strokeRect(hx - 3.5, hy - 3.5, 7, 7);
        }
        ctx.restore();
        pill(ctx, `${Math.round(sel.w)} × ${Math.round(sel.h)}`, sel.x + sel.w / 2, sel.y + sel.h + 16, BLUE, '#fff', sm.sel);
      }

      // Design: redlines, one after another
      if (sm.red > 0.01) {
        const t = (d: number) => (reduce ? 1 : clamp((T - d) / 0.5)) * sm.red;
        redline(ctx, 240, 218, 240, 234, '16', t(0.7));
        redline(ctx, 312, 284, 328, 284, '16', t(0.95));
        redline(ctx, SCREEN.x, 163, 170, 163, '20', t(1.2));
        redline(ctx, 470, 79, 470, 108, '16', t(1.45));
      }

      // Build: the cursor arrives, presses, and leaves
      if (sm.cur > 0.01) {
        const arrive = easeInOut(clamp((Tb - 0.7) / 1.1));
        const cx = lerp(560, BLOCKS[1].x + 20 + 50, arrive);
        const cy = lerp(370, BLOCKS[1].y + 66 + 16, arrive);
        cursor(ctx, cx, cy, sm.cur, press);
      }

      // Ship: it's live
      if (sm.live > 0.01) {
        const y = CENTER.y - 30 * (1 - sm.scale) + (SCREEN.h / 2) * sm.scale + 26;
        ctx.save();
        ctx.globalAlpha = sm.live;
        ctx.font = '500 12px "Geist", system-ui, sans-serif';
        const label = 'Live';
        const w = ctx.measureText(label).width + 34;
        roundRect(ctx, { x: CENTER.x - w / 2, y: y - 13, w, h: 26 }, 13);
        ctx.fillStyle = '#fff';
        ctx.shadowColor = 'rgba(0,0,0,0.1)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 6;
        ctx.fill();
        ctx.shadowColor = 'transparent';
        const pulse = 0.5 + 0.5 * Math.sin(time * 4);
        ctx.beginPath();
        ctx.arc(CENTER.x - w / 2 + 14, y, 3.5 + pulse * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(31,163,91,${0.25 * (1 - pulse)})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(CENTER.x - w / 2 + 14, y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = GREEN;
        ctx.fill();
        ctx.fillStyle = '#111';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, CENTER.x - w / 2 + 24, y + 0.5);
        ctx.restore();
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [reduce]);

  return <canvas ref={canvas} aria-hidden className="block h-auto w-full" style={{ aspectRatio: `${W} / ${H}` }} />;
}
