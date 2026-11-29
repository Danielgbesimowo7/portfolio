import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { dur, ease } from '../../lib/motion';
import { scrollToY } from '../../lib/lenis';
import { ScaleBox } from '../ScaleBox';
import { FilmCard } from './FilmCard';
import { LiveLinks } from './LiveLinks';
import { coverSize, TAG, type Item } from './items';
import type { OpenFilm } from './VideoModal';

/* ── The Exhibition ───────────────────────────────────────────────────────
 * A quiet 3D gallery you walk through. Scrolling moves a camera forward along a corridor:
 * pieces float at their own depth on alternating sides, over a floor grid that runs to the
 * horizon. A piece comes into focus as you reach it, then glides out past the edge of the
 * screen. The camera eases at every piece, so it lingers without snapping.
 * The focused piece's caption and a clickable progress rail sit at the bottom.
 *
 * Everything moves by writing transforms straight to the DOM on scroll. React only
 * re-renders when the focused piece changes.
 */

const GAP = 1050; // depth between pieces, px
const PERSPECTIVE = 1100;
const Y = [0, -34, 42, -26, 30, -40, 24, 0];

type Piece = { kind: 'item'; item: Item };
type FilmsState = { open: OpenFilm | null; resume: Record<string, number> };

export function Exhibition({
  items,
  films,
  onOpenFilm,
  onOpenCover,
}: {
  items: Item[];
  films: FilmsState;
  onOpenFilm: (o: OpenFilm) => void;
  onOpenCover: (item: Item) => void;
}) {
  const section = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const pieceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const focusRef = useRef(0);
  const [focus, setFocus] = useState(0);
  const [vw, setVw] = useState(1440);
  const [cursor, setCursor] = useState<string | null>(null);
  const [atStart, setAtStart] = useState(true);

  const pieces: Piece[] = useMemo(() => items.map((item) => ({ kind: 'item' as const, item })), [items]);
  const N = pieces.length;

  // where each piece hangs in the corridor
  const layout = useMemo(
    () =>
      pieces.map((p, i) => {
        const wide = p.kind === 'item' && p.item.wide;
        const side = i === 0 || i === pieces.length - 1 ? 0 : i % 2 ? 1 : -1; // first and last stand centre stage
        const w = wide ? Math.min(900, vw * 0.6) : Math.min(640, vw * 0.42);
        return { side, w, x: side * vw * 0.21, y: Y[i % Y.length], rot: -side * 10, z: -i * GAP };
      }),
    [pieces, vw],
  );

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });

  /** camera position (in pieces) for a scroll progress */
  const camAt = (p: number) => {
    const t = Math.max(0, Math.min(1, p)) * (N - 1);
    const k = Math.min(N - 2, Math.floor(t));
    const f = t - k;
    // ease within each step so the camera lingers at every piece
    return k + f - (Math.sin(2 * Math.PI * f) / (2 * Math.PI)) * 0.88;
  };

  /** writes every piece's transform for a scroll progress (DOM only, no React state) */
  const place = (p: number) => {
    const cam = camAt(p) * GAP;
    if (world.current) world.current.style.transform = `translateZ(${cam.toFixed(1)}px)`;

    layout.forEach((L, i) => {
      const el = pieceRefs.current[i];
      if (!el) return;
      const d = L.z + cam; // 0 = in focus, negative = ahead, positive = passed
      const passed = Math.max(0, d) / 650;
      // glide out past the edges instead of flying through the viewer
      const x = L.side === 0 ? 0 : L.x * (1 + passed * 1.6);
      const y = L.side === 0 ? L.y - passed * 420 : L.y;
      const fadeIn = Math.min(1, Math.max(0, (d + 3.8 * GAP) / (1.4 * GAP)));
      // centre pieces would fly into the viewer, so they lift away and fade sooner
      const fadeOut = Math.min(1, Math.max(0, L.side === 0 ? 1 - (d - 30) / 240 : 1 - (d - 100) / 420));
      const o = Math.min(fadeIn, fadeOut);
      el.style.transform = `translate3d(${(x - L.w / 2).toFixed(1)}px, ${y.toFixed(1)}px, ${L.z}px) rotateY(${(L.rot * (1 + passed)).toFixed(2)}deg)`;
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      el.style.pointerEvents = d > -1.6 * GAP && d < 200 ? 'auto' : 'none';
    });

  };

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    place(p);
    const nf = Math.max(0, Math.min(N - 1, Math.round(camAt(p))));
    if (nf !== focusRef.current) {
      focusRef.current = nf;
      setFocus(nf);
    }
    setAtStart(p < 0.015);
  });
  useLayoutEffect(() => {
    place(scrollYProgress.get());
  });

  useLayoutEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const jump = (i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + (i / (N - 1)) * (el.offsetHeight - window.innerHeight));
  };

  // cursor pill
  const mx = useMotionValue(-200);
  const my = useMotionValue(-200);
  const sx = useSpring(mx, { stiffness: 500, damping: 40 });
  const sy = useSpring(my, { stiffness: 500, damping: 40 });

  const current = pieces[focus];
  const caption = { title: current.item.title, sub: current.item.sub, tag: TAG[current.item.kind], links: current.item.links };

  return (
    <section ref={section} aria-label="Play, as an exhibition" className="relative" style={{ height: `${N * 80 + 100}vh` }}>
      <div
        className="sticky top-0 h-screen overflow-hidden"
        style={{ perspective: PERSPECTIVE, perspectiveOrigin: '50% 46%' }}
        onPointerMove={(e) => {
          mx.set(e.clientX);
          my.set(e.clientY);
        }}
      >
        {/* the world: everything at its depth, moved as one by the camera */}
        <div ref={world} className="absolute left-1/2 top-[46%]" style={{ transformStyle: 'preserve-3d' }}>
          {/* floor grid running off to the horizon */}
          <div
            aria-hidden
            className="pointer-events-none absolute bg-[linear-gradient(#e2e2df_1px,transparent_1px),linear-gradient(90deg,#e2e2df_1px,transparent_1px)] bg-[length:150px_150px] [mask-image:linear-gradient(to_bottom,black_0%,black_40%,transparent_95%)]"
            style={{
              width: 6000,
              height: (N + 4) * GAP,
              transformOrigin: 'top left',
              transform: `translate3d(-3000px, 330px, ${GAP * 1.2}px) rotateX(-90deg)`,
            }}
          />

          {pieces.map((p, i) => {
            const L = layout[i];
            const label = p.item.links ? 'Visit site ↗' : p.item.film ? 'Play film' : 'View';
            return (
              <div
                key={p.item.id}
                ref={(el) => {
                  pieceRefs.current[i] = el;
                }}
                className="group/card absolute left-0 top-0 -translate-y-1/2"
                style={{ width: L.w, willChange: 'transform, opacity' }}
                onPointerEnter={() => setCursor(label)}
                onPointerLeave={() => setCursor(null)}
              >
                <div className="rounded-[20px] shadow-[0_60px_90px_-50px_rgba(0,0,0,0.4)]">
                  {p.item.links ? (
                    <a
                      href={p.item.links.site}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Visit ${p.item.title} (opens in a new tab)`}
                      className="block w-full overflow-hidden rounded-[20px]"
                    >
                      <div className="transition-transform duration-700 ease-soft group-hover/card:scale-[1.02]">
                        <ScaleBox width={coverSize(p.item).w} height={coverSize(p.item).h}>
                          {p.item.cover}
                        </ScaleBox>
                      </div>
                    </a>
                  ) : p.item.film ? (
                    <FilmCard
                      id={p.item.id}
                      film={p.item.film}
                      cover={p.item.cover}
                      light={p.item.lightPill}
                      open={films.open?.id === p.item.id}
                      resumeAt={films.resume[p.item.id] ?? null}
                      active={focus === i}
                      onOpen={(from, poster) => onOpenFilm({ id: p.item.id, film: p.item.film!, from, poster })}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenCover(p.item)}
                      aria-label={`View ${p.item.title}`}
                      className="block w-full overflow-hidden rounded-[20px] text-left"
                    >
                      <div className="transition-transform duration-700 ease-soft group-hover/card:scale-[1.02]">
                        <ScaleBox width={coverSize(p.item).w} height={coverSize(p.item).h}>
                          {p.item.cover}
                        </ScaleBox>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* caption for the piece in focus */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-6 pb-8 sm:px-12 sm:pb-10">
          <div className="mx-auto flex max-w-[1248px] items-end justify-between gap-8">
            <div className="min-w-0">
              <p className="font-gmono text-[12px] tabular-nums text-hint">
                {String(focus + 1).padStart(2, '0')} <span className="text-line">/</span> {String(N).padStart(2, '0')}
              </p>
              <div className="relative mt-2 h-[34px] overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={caption.title}
                    className="text-[28px] font-medium leading-[34px] tracking-[-0.03em] text-text"
                    initial={{ y: '105%' }}
                    animate={{ y: '0%', transition: { duration: 0.5, ease } }}
                    exit={{ y: '-105%', transition: { duration: 0.3, ease } }}
                  >
                    {caption.title}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="relative mt-1 h-[22px] overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={caption.sub}
                    className="text-[15px] leading-[22px] text-sub"
                    initial={{ y: '105%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1, transition: { duration: 0.5, ease, delay: 0.06 } }}
                    exit={{ y: '-105%', opacity: 0, transition: { duration: 0.25, ease } }}
                  >
                    {caption.sub}
                  </motion.p>
                </AnimatePresence>
              </div>
              <AnimatePresence initial={false}>
                {caption.links && (
                  <motion.div
                    key="links"
                    className="pointer-events-auto"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease, delay: 0.12 } }}
                    exit={{ opacity: 0, y: 6, transition: { duration: 0.2 } }}
                  >
                    <LiveLinks links={caption.links} className="mt-4" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* progress rail */}
            <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-3">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={caption.tag}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: dur.fast, ease }}
                  className="rounded-full border border-line bg-white px-[13px] py-[8px] font-gmono text-[11px] leading-[normal] text-sub"
                >
                  {caption.tag}
                </motion.span>
              </AnimatePresence>
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Pieces">
                {pieces.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={focus === i}
                    aria-label={p.item.title}
                    onClick={() => jump(i)}
                    className="group/tick grid h-6 place-items-center px-0.5"
                  >
                    <span
                      className={`block h-[3px] rounded-full transition-[width,background-color] duration-500 ease-soft ${
                        focus === i ? 'w-8 bg-text' : 'w-3 bg-[#d9d9d6] group-hover/tick:bg-[#b5b5b2]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* scroll hint */}
        <AnimatePresence>
          {atStart && (
            <motion.p
              className="pointer-events-none absolute left-1/2 top-[86px] flex -translate-x-1/2 items-center gap-3 font-gmono text-[11px] uppercase tracking-[0.08em] text-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: dur.base, ease }}
            >
              Scroll to walk through
              <span className="relative block h-px w-10 overflow-hidden bg-line">
                <motion.span className="absolute inset-y-0 left-0 w-4 bg-text" animate={{ x: [-16, 40] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} />
              </span>
            </motion.p>
          )}
        </AnimatePresence>

        {/* cursor pill */}
        <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-50" style={{ x: sx, y: sy }}>
          <AnimatePresence>
            {cursor && (
              <motion.span
                key={cursor}
                className="absolute left-4 top-4 whitespace-nowrap rounded-full bg-text px-3.5 py-2 text-[13px] font-medium text-white"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.2, ease }}
              >
                {cursor}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
