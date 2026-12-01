import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useState, type PointerEvent } from 'react';
import { dur, ease, rise, stagger } from '../../lib/motion';
import { Button, container } from './ui';
import { RevealWords } from './RevealWords';
import { HeroOrbit } from './HeroOrbit';
import avatar from '../../assets/v2/avatar-daniel.webp';
import dotGreen from '../../assets/v2/dot-green.svg';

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

/* ── Hero ─────────────────────────────────────────────────────────────── */

const LINES = [
  <>
    I design digital <span className="accent text-brand">products</span>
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

          <h1 className="-ml-[3px] mt-7 text-[clamp(40px,5vw,72px)] font-medium leading-[1.08] tracking-[-0.025em] text-text">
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

        <HeroOrbit mx={smx} my={smy} />
      </div>
    </section>
  );
}
