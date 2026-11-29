import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { dur, ease, rise, stagger } from '../../lib/motion';
import { screen } from '../../lib/screens';
import { Button, container } from './ui';
import { RevealWords } from './RevealWords';
import { IPhone } from './IPhone';
import avatar from '../../assets/v2/avatar-daniel.webp';
import dotGreen from '../../assets/v2/dot-green.svg';
import cursorIcon from '../../assets/v2/cursor.svg';
import portrait3 from '../../assets/v2/portrait-3.webp';
import portrait2 from '../../assets/v2/portrait-2.webp';
import style4 from '../../assets/v2/life/style-4.webp';

/** Current time in Lagos, e.g. "04:05". */
function useLagosTime() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Africa/Lagos' }).format(
      new Date(),
    );
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 15_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

/* ── Composition: portrait, one phone, one colour ─────────────────────────
 * The portrait is the focal point. A single phone overlaps its corner and presents one
 * product at a time; the glow behind the portrait takes that product's colour. Daniel's
 * cursor rests on the phone and clicks to the next product every few seconds.
 */

const PRODUCTS = [
  { slug: 'gadar', name: 'Gadar', kind: 'Social planning', screen: 'g_home', color: '#ff5a43' },
  { slug: 'reva', name: 'Reva', kind: 'Creator analytics', screen: 'r_home', color: '#3d7bff' },
  { slug: 'vanta', name: 'Vanta', kind: 'Fintech', screen: 'v_home', color: '#27a936' },
] as const;

/** one photo per product, so the portrait changes with each click */
const PHOTOS = [
  { src: portrait3, alt: 'Daniel Gbesimowo in a black shirt' },
  { src: portrait2, alt: 'Daniel Gbesimowo outdoors in Lagos' },
  { src: style4, alt: 'Daniel Gbesimowo in profile' },
];

const CYCLE_MS = 4200;

function Composition({ mx, my }: { mx: MotionValue<number>; my: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const [p, setP] = useState(0);
  const [press, setPress] = useState(false);
  const [ripple, setRipple] = useState(0);
  const product = PRODUCTS[p];

  // the cursor clicks the phone to bring up the next product
  useEffect(() => {
    if (reduce) return;
    let t2 = 0;
    const id = setInterval(() => {
      setPress(true);
      setRipple((n) => n + 1);
      t2 = window.setTimeout(() => {
        setPress(false);
        setP((n) => (n + 1) % PRODUCTS.length);
      }, 140);
    }, CYCLE_MS);
    return () => {
      clearInterval(id);
      clearTimeout(t2);
    };
  }, [reduce]);

  // gentle depth: portrait and phone drift apart with the mouse
  const portraitX = useTransform(mx, [-1, 1], [-6, 6]);
  const portraitY = useTransform(my, [-1, 1], [-4, 4]);
  const phoneX = useTransform(mx, [-1, 1], [12, -12]);
  const phoneY = useTransform(my, [-1, 1], [8, -8]);

  return (
    <div className="relative mx-auto w-full max-w-[460px] lg:mt-[48px]">
      {/* product-coloured glow */}
      <motion.div
        aria-hidden
        className="absolute -inset-10 -z-10 rounded-[60px] blur-[70px]"
        initial={{ opacity: 0 }}
        animate={{ backgroundColor: product.color, opacity: 0.3 }}
        transition={{ duration: 1.2, ease }}
      />

      {/* portrait + phone share one box, so the phone anchors to the portrait */}
      <div className="relative">
      {/* portrait */}
      <motion.div
        className="relative ml-auto w-[86%]"
        style={{ x: portraitX, y: portraitY }}
        initial={{ opacity: 0, y: reduce ? 0 : 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: dur.slow, ease, delay: 0.15 }}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-tile shadow-[0_40px_80px_-36px_rgba(0,0,0,0.45)]">
          {PHOTOS.map((ph, n) => (
            <motion.img
              key={ph.src}
              src={ph.src}
              alt={n === p ? ph.alt : ''}
              aria-hidden={n !== p}
              draggable={false}
              className="absolute inset-0 size-full object-cover"
              initial={false}
              animate={{ opacity: n === p ? 1 : 0, scale: n === p ? 1 : 1.04 }}
              transition={{ duration: 0.9, ease }}
            />
          ))}
        </div>
        {/* selection frame */}
        <motion.div aria-hidden className="pointer-events-none absolute -inset-1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: dur.base, delay: 0.8 }}>
          <span className="absolute inset-0 border-[1.5px] border-select" />
          {['-left-[5px] -top-[5px]', '-right-[5px] -top-[5px]', '-bottom-[5px] -left-[5px]', '-bottom-[5px] -right-[5px]'].map((pos) => (
            <span key={pos} className={`absolute size-2.5 border-[1.5px] border-select bg-white ${pos}`} />
          ))}
        </motion.div>
      </motion.div>

      {/* the phone, presenting one product at a time */}
      <motion.div
        className="absolute -bottom-10 left-0 z-10"
        style={{ x: phoneX, y: phoneY }}
        initial={{ opacity: 0, y: reduce ? 0 : 60, rotate: reduce ? -6 : 4 }}
        animate={{ opacity: 1, y: 0, rotate: -6 }}
        transition={{ type: 'spring', stiffness: 110, damping: 16, delay: 0.4 }}
      >
        <Link to={`/work/${product.slug}`} aria-label={`Open the ${product.name} case study`} className="group/phone relative block">
          <div className="transition-transform duration-500 ease-soft group-hover/phone:-translate-y-1.5">
            <IPhone width={170}>
              <AnimatePresence initial={false}>
                <motion.img
                  key={product.slug}
                  src={screen(product.screen)}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 size-full object-cover"
                  initial={{ opacity: 0, y: '6%' }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: '-4%' }}
                  transition={{ duration: 0.6, ease }}
                />
              </AnimatePresence>
            </IPhone>
          </div>

          {/* Daniel's cursor, resting on the phone */}
          <motion.div aria-hidden className="pointer-events-none absolute bottom-[30%] right-[-14px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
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
              <img src={cursorIcon} alt="" width={22} height={24} className="-ml-0.5 -mt-0.5 block drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]" />
              <span className="absolute left-[18px] top-6 whitespace-nowrap rounded-full bg-brand px-2.5 py-1 text-[12px] font-medium leading-[normal] text-white">Daniel</span>
            </motion.div>
          </motion.div>
        </Link>
      </motion.div>

      </div>

      {/* product name + progress */}
      <div className="mt-6 flex items-center justify-end gap-4 pr-1">
        <AnimatePresence mode="wait">
          <motion.p
            key={product.slug}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: dur.fast, ease }}
            className="flex items-center gap-2 text-[14px] font-medium leading-[normal] text-text"
          >
            <span className="size-2 rounded-full" style={{ backgroundColor: product.color }} />
            {product.name}
            <span className="font-normal text-sub">{product.kind}</span>
          </motion.p>
        </AnimatePresence>
        <div aria-hidden className="flex gap-1.5">
          {PRODUCTS.map((pr, n) => (
            <motion.span
              key={pr.slug}
              className="h-1 rounded-full"
              animate={{ width: n === p ? 22 : 8, backgroundColor: n === p ? pr.color : '#dcdcd8' }}
              transition={{ duration: dur.base, ease }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Hero ─────────────────────────────────────────────────────────────── */

const LINES = [
  <>
    I design digital <span className="text-brand">products</span>
  </>,
  <>people choose to use</>,
];
const AFTER = 0.1 + stagger + 0.15;

export function Hero() {
  const reduce = useReducedMotion();
  const time = useLagosTime();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 50, damping: 18 });
  const smy = useSpring(my, { stiffness: 50, damping: 18 });

  const enter = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : rise },
    animate: { opacity: 1, y: 0 },
    transition: { duration: dur.slow, ease, delay },
  });

  const lean = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || reduce) return;
    mx.set((e.clientX / window.innerWidth) * 2 - 1);
    my.set((e.clientY / window.innerHeight) * 2 - 1);
  };

  return (
    <section id="top" data-nav="home" onPointerMove={lean} className="relative overflow-hidden pt-[88px] sm:pt-[104px]">
      <div className={`${container} relative grid items-center gap-x-12 gap-y-20 pb-24 lg:grid-cols-[minmax(0,1fr)_460px] lg:pb-[120px]`}>
        <div className="relative z-10 min-w-0 pt-10 lg:pt-16">
          <motion.p {...enter(0)} className="flex flex-wrap items-center gap-2.5 font-gmono text-[12px] leading-[normal] tracking-[0.04em] text-hint">
            <motion.img src={dotGreen} alt="" width={7} height={7} animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
            <span className="font-medium text-text">OPEN TO WORK</span>
            <span>/</span>
            <span>PRODUCT DESIGNER</span>
            <span>/</span>
            <span>
              LAGOS · <time>{time}</time> WAT
            </span>
          </motion.p>

          <motion.div {...enter(0.05)} className="mt-[49px] inline-flex items-center gap-3 rounded-full border border-line bg-white py-2 pl-2 pr-[18px]">
            <img src={avatar} alt="" width={40} height={40} className="size-10 rounded-full object-cover" />
            <span className="flex flex-col gap-0.5 whitespace-nowrap leading-[normal]">
              <span className="text-[16px] font-semibold text-text">Daniel Gbesimowo</span>
              <span className="text-[13px] font-medium text-sub">Product designer | Product Engineer</span>
            </span>
          </motion.div>

          <h1 className="-ml-[3px] mt-7 text-[clamp(40px,5vw,72px)] font-medium leading-[1.08] tracking-[-0.04em] text-text">
            {LINES.map((line, i) => (
              <span key={i} className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
                <motion.span
                  className="block"
                  initial={{ y: reduce ? 0 : '100%', opacity: reduce ? 0 : 1 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: dur.slow, ease, delay: 0.1 + i * stagger }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <RevealWords
            onMount
            delay={AFTER}
            className="mt-7 max-w-[560px] text-[17px] leading-[1.55] text-sub sm:text-[20px]"
            text="From B2B and B2C SaaS to Fintech, AI and Web3, I bring product thinking and visual precision together to make digital experiences work better for people to use."
          />

          <motion.div {...enter(AFTER + stagger)} className="mt-9 flex flex-wrap gap-3">
            <Button to="/#contact" variant="dark">
              Get in touch
            </Button>
            <Button to="/#work">See my works</Button>
          </motion.div>
        </div>

        <Composition mx={smx} my={smy} />
      </div>
    </section>
  );
}
