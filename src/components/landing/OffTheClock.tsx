import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { dur, ease, rise, stagger } from '../../lib/motion';
import { OFF_CLOCK_PHOTOS } from '../../data/site';
import { SectionHead, container } from './ui';

const CARDS = [
  {
    key: 'gym' as const,
    title: 'Working out',
    sub: 'THE GYM, AND MODELLING',
    rotate: 2.5,
    x: -24,
    y: 10,
    note: 'Progress is invisible for weeks, then suddenly obvious. Training taught me to trust the reps, in the gym and in Figma.',
  },
  {
    key: 'walks' as const,
    title: 'Long walks',
    sub: 'NATURE, IDEALLY GREEN',
    rotate: -1.5,
    x: 0,
    y: 0,
    note: 'Most of my ideas show up on foot. Somewhere green, phone in my pocket, the problem slowly untangling.',
  },
  {
    key: 'food' as const,
    title: 'Cooking',
    sub: 'HOME-COOKED, MOSTLY BY ME',
    rotate: 1.5,
    x: 0,
    y: 7,
    note: 'I cook the way I design: start with what’s there, taste as I go, and plate it like someone’s watching.',
  },
  {
    key: 'style' as const,
    title: 'Style',
    sub: 'BLACK, WHITE AND SILVER',
    rotate: -2.5,
    x: 23,
    y: -3,
    note: 'Mostly monochrome, one piece of silver. Same rule as my interfaces: one accent, and it has to mean something.',
  },
];

/** How long each photo stays up, in ms. */
const HOLD = 3200;

/**
 * Cycles through a card's photos while it's on screen: each one crossfades in with a slow
 * zoom, like a little slideshow. Cards are offset so they don't all change at once.
 */
export function Slideshow({ photos, title, offset }: { photos: string[]; title: string; offset: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  // every photo stays mounted (so it's loaded before its turn) and the next one fades in on
  // top of the current one; the blank tile never shows through, which caused flashes on phones
  const [{ i, prev }, setShow] = useState({ i: 0, prev: -1 });
  const imgs = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    if (photos.length < 2 || !inView || reduce) return;
    // only move on once the next photo has actually arrived (slow mobile connections)
    const step = () =>
      setShow((s) => {
        const next = imgs.current[(s.i + 1) % photos.length];
        return next?.complete && next.naturalWidth ? { i: (s.i + 1) % photos.length, prev: s.i } : s;
      });
    let interval = 0;
    const start = window.setTimeout(() => {
      step();
      interval = window.setInterval(step, HOLD);
    }, HOLD + offset);
    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, [photos.length, inView, reduce, offset]);

  return (
    <div ref={ref} className="absolute inset-0">
      {photos.map((src, n) => (
        <motion.img
          key={src}
          ref={(el) => {
            imgs.current[n] = el;
          }}
          src={src}
          alt={n === 0 ? title : ''}
          aria-hidden={n !== i}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 size-full object-cover"
          style={{ zIndex: n === i ? 2 : n === prev ? 1 : 0 }}
          initial={false}
          animate={
            n === i
              ? prev === -1
                ? { opacity: 1, scale: 1 }
                : { opacity: [0, 1], scale: [1.08, 1] } // the incoming photo always fades up from nothing
              : { opacity: n === prev ? 1 : 0, scale: 1 }
          }
          transition={{ opacity: { duration: dur.slow, ease }, scale: { duration: HOLD / 1000 + 0.7, ease: 'linear' } }}
        />
      ))}

      {/* which photo is up */}
      {photos.length > 1 && (
        <div aria-hidden className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/25 px-2 py-1.5 backdrop-blur-sm">
          {photos.map((p, n) => (
            <motion.span
              key={p}
              className="h-1.5 rounded-full bg-white"
              animate={{ width: n === i ? 14 : 6, opacity: n === i ? 1 : 0.55 }}
              transition={{ duration: dur.base, ease }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** Sticky note that peels out from behind a card's top corner. */
function Note({ text, show, side }: { text: string; show: boolean; side: 'left' | 'right' }) {
  const reduce = useReducedMotion();
  const tilt = side === 'right' ? 4 : -4;
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="note"
          className={`pointer-events-none absolute -top-10 z-20 w-[214px] ${side === 'right' ? 'right-2 origin-bottom-left md:-right-10' : 'left-2 origin-bottom-right md:-left-10'}`}
          initial={{ opacity: 0, scale: reduce ? 1 : 0.6, rotate: reduce ? tilt : tilt * 3, y: reduce ? 0 : 16 }}
          animate={{ opacity: 1, scale: 1, rotate: tilt, y: 0 }}
          exit={{ opacity: 0, scale: reduce ? 1 : 0.85, y: reduce ? 0 : 8, transition: { duration: dur.fast, ease } }}
          transition={{ type: 'spring', stiffness: 380, damping: 24 }}
        >
          {/* tape */}
          <span aria-hidden className="absolute -top-2.5 left-1/2 z-10 h-5 w-14 -translate-x-1/2 -rotate-3 bg-white/70 shadow-[0_1px_2px_rgba(0,0,0,0.08)]" />
          <div className="relative overflow-hidden rounded-[3px] bg-[#fff3b0] px-4 pb-5 pt-5 shadow-[0_1px_1px_rgba(0,0,0,0.05),0_14px_28px_-10px_rgba(0,0,0,0.28)]">
            <p className="text-[14px] leading-[1.5] text-[#3d3a2f]">{text}</p>
            <span
              aria-hidden
              className="absolute bottom-0 right-0 size-5"
              style={{ background: 'linear-gradient(135deg, #f1dd7c 50%, var(--color-paper) 50%)' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function OffTheClock() {
  const [active, setActive] = useState<string | null>(null);
  return (
    <section id="off-the-clock" className={`${container} pb-[144px]`}>
      <SectionHead label="Off the clock" title="When I’m not in Figma." />
      <motion.ul
        className="no-scrollbar -mx-6 mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto px-8 pb-6 pt-14 md:mx-0 md:grid md:grid-cols-2 md:justify-items-center md:gap-y-12 md:overflow-visible md:px-0 md:pb-0 md:pt-8 lg:mt-[44px] lg:grid-cols-4"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
      >
        {CARDS.map((c, n) => {
          const photos = OFF_CLOCK_PHOTOS[c.key];
          return (
            <motion.li
              key={c.key}
              className={`relative shrink-0 snap-center outline-none lg:[translate:var(--tx)_var(--ty)] ${active === c.key ? 'z-10' : ''}`}
              style={{ '--tx': `${c.x}px`, '--ty': `${c.y}px` } as CSSProperties}
              variants={{
                hidden: { opacity: 0, y: rise, rotate: c.rotate },
                show: { opacity: 1, y: 0, rotate: c.rotate, transition: { duration: dur.slow, ease } },
              }}
              whileHover={{ rotate: 0, y: -4, transition: { duration: dur.base, ease } }}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(c.key)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
              onClick={() => setActive((a) => (a === c.key ? null : c.key))}
              onFocus={() => setActive(c.key)}
              onBlur={() => setActive(null)}
              tabIndex={0}
              aria-label={`${c.title}: ${c.note}`}
            >
              <Note text={c.note} show={active === c.key} side={n === CARDS.length - 1 ? 'left' : 'right'} />
              <figure className="flex w-[282px] flex-col gap-3.5 rounded-[20px] border border-line bg-white px-3 pb-5 pt-3 shadow-[0_10px_14px_rgba(0,0,0,0.06)]">
                <div className="relative h-[300px] overflow-hidden rounded-[12px] bg-tile">
                  {photos.length ? (
                    <Slideshow photos={photos} title={c.title} offset={n * 900} />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-[13px] font-medium text-hint">Add photo</span>
                  )}
                </div>
                <figcaption className="flex flex-col gap-1 whitespace-nowrap px-1.5 leading-[normal]">
                  <span className="text-[17px] font-semibold text-text">{c.title}</span>
                  <span className="font-gmono text-[10px] tracking-[0.04em] text-hint">{c.sub}</span>
                </figcaption>
              </figure>
            </motion.li>
          );
        })}
      </motion.ul>
    </section>
  );
}
