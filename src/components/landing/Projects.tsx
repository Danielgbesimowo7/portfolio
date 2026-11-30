import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { dur, ease, fadeUp, Reveal, stagger } from '../../lib/motion';
import { ScaleBox } from '../ScaleBox';
import { IPhone } from './IPhone';
import { Button, Caption, container } from './ui';
import gHome from '../../assets/v2/g_home.webp';
import gDate from '../../assets/v2/g_date.png';
import gVote from '../../assets/v2/g_vote.png';
import gConfirmed from '../../assets/v2/g_confirmed.webp';
import rConnect from '../../assets/v2/r_connect.png';
import rHome from '../../assets/v2/r_home.png';
import rActions from '../../assets/v2/r_actions.png';
import rRec from '../../assets/v2/r_rec.png';
import vHome from '../../assets/v2/v_home.png';
import vWallets from '../../assets/v2/v_wallets.png';
import vExreview from '../../assets/v2/v_exreview.png';
import vSplit from '../../assets/v2/v_split.png';
import dotGadar from '../../assets/v2/dot-gadar.svg';
import dotReva from '../../assets/v2/dot-reva.svg';
import dotVanta from '../../assets/v2/dot-vanta.svg';
import { RevealWords } from './RevealWords';
import { BrowserFrame } from '../case/Web';
import { screen } from '../../lib/screens';
import { CAMPUS, CAMPUS_LIVE } from '../../data/campusShelf';

type Project = {
  slug: string;
  num: string;
  name: string;
  dot: string;
  meta: string;
  desc: string;
  screens: { src: string; caption: string }[];
  call: string;
  /** web products: a browser frame leads, phones follow */
  web?: { desktop: string; caption: string; url: string };
  /** colour of the meta dot when there's no dot asset */
  accent?: string;
};

const ALL_PROJECTS: Project[] = [
  {
    slug: 'campusshelf',
    num: '01',
    name: 'CampusShelf',
    dot: '',
    accent: CAMPUS.accent,
    meta: 'MARKETPLACE · WEB · CLIENT PROJECT',
    desc: 'A live campus book marketplace, redesigned end to end: one account instead of a role picker, one home instead of two, and money you can follow from checkout to payout.',
    web: { desktop: 'cs_d_shop', caption: 'Signed-in shop', url: CAMPUS.url },
    screens: [
      { src: screen('cs_m_pdp'), caption: 'Product detail' },
      { src: screen('cs_m_rule7'), caption: 'Escrow' },
    ],
    call: 'Buyers’ money sits in escrow until they confirm the book arrived, and every side can see where it is.',
  },
  {
    slug: 'gadar',
    num: '02',
    name: 'Gadar',
    dot: dotGadar,
    meta: 'SOCIAL PLANNING · IOS · END TO END',
    desc: 'A social planning app that turns “we should hang out” into a plan with a time, a place and everyone told.',
    screens: [
      { src: gHome, caption: 'Find something' },
      { src: gDate, caption: 'Pick a time' },
      { src: gVote, caption: 'Vote on it' },
      { src: gConfirmed, caption: 'It’s a plan' },
    ],
    call: 'The organiser decides. The vote only advises, so a 2–2 tie never stalls a plan.',
  },
  {
    slug: 'reva',
    num: '03',
    name: 'Reva',
    dot: dotReva,
    meta: 'CREATOR ANALYTICS · IOS · END TO END',
    desc: 'An analytics app that shows creators which posts actually earn money, and what to post next.',
    screens: [
      { src: rConnect, caption: 'Connect platforms' },
      { src: rHome, caption: 'Revenue, explained' },
      { src: rActions, caption: 'What to do next' },
      { src: rRec, caption: 'Why Reva says so' },
    ],
    call: 'Every number on the home screen comes with one sentence explaining why it moved.',
  },
  {
    slug: 'vanta',
    num: '04',
    name: 'Vanta',
    dot: dotVanta,
    meta: 'FINTECH · IOS + WEB · END TO END',
    desc: 'A multi-currency wallet for freelancers paid from abroad, with every rate and fee shown before you tap.',
    screens: [
      { src: vHome, caption: 'Home' },
      { src: vWallets, caption: 'Available vs pending' },
      { src: vExreview, caption: 'Rate locked' },
      { src: vSplit, caption: 'Smart Split' },
    ],
    call: 'Money that hasn’t arrived yet is never shown as money you can spend.',
  },
];

/** CampusShelf is hidden until it's cleared to publish; the rest are numbered in order */
const PROJECTS: Project[] = ALL_PROJECTS.filter((p) => CAMPUS_LIVE || p.slug !== 'campusshelf').map((p, i) => ({
  ...p,
  num: String(i + 1).padStart(2, '0'),
}));

/** On hover the four phones spread: the outer ones slide out 8px, all lift 6px. */
const SPREAD_X = [-8, 0, 0, 8];

function usePrecisePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return fine;
}

function ScreensPanel({ p }: { p: Project }) {
  const fine = usePrecisePointer();
  const reduce = useReducedMotion();
  const [over, setOver] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 300, damping: 30 });
  const y = useSpring(my, { stiffness: 300, damping: 30 });

  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const enter = (e: PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    // start the pill where the pointer is, not where it last left
    x.jump(e.clientX - r.left);
    y.jump(e.clientY - r.top);
    move(e);
    setOver(true);
  };

  const web = p.web && (
    <motion.div
      className="relative h-[672px] w-[1248px]"
      style={{ background: 'color-mix(in srgb, ' + (p.accent ?? '#000') + ' 5%, #f0f0ef)' }}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-10% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
    >
      <motion.div variants={fadeUp} className="absolute left-[46px] top-[54px] w-[800px]">
        <motion.div animate={over && !reduce ? { y: -6 } : { y: 0 }} transition={{ duration: dur.base, ease }}>
          <BrowserFrame s={p.web.desktop} url={p.web.url} alt={`${p.name}: ${p.web.caption}`} />
        </motion.div>
        <Caption num="01" className="mt-6">
          {p.web.caption}
        </Caption>
      </motion.div>
      {p.screens.map((s, i) => (
        <motion.div key={s.src} variants={fadeUp} className="absolute top-[86px]" style={{ left: 878 + i * 184 }}>
          <motion.div animate={over && !reduce ? { x: i ? 8 : 0, y: -6 } : { x: 0, y: 0 }} transition={{ duration: dur.base, ease }}>
            <IPhone src={s.src} alt={`${p.name}: ${s.caption}`} width={176} float={i + 1} />
          </motion.div>
          <Caption num={`0${i + 2}`} className="absolute -left-[3px] top-[402px]">
            {s.caption}
          </Caption>
        </motion.div>
      ))}
    </motion.div>
  );

  const phones = (
    <motion.div
      className="relative h-[672px] w-[1248px]"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-10% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
    >
      {p.screens.map((s, i) => (
        <motion.div key={s.src} variants={fadeUp} className="absolute top-10" style={{ left: 55 + i * 298 }}>
          <motion.div
            animate={over && !reduce ? { x: SPREAD_X[i], y: -6 } : { x: 0, y: 0 }}
            transition={{ duration: dur.base, ease }}
          >
            <IPhone src={s.src} alt={`${p.name}: ${s.caption}`} float={i} />
          </motion.div>
          <Caption num={`0${i + 1}`} className="absolute -left-[3px] top-[568px]">
            {s.caption}
          </Caption>
        </motion.div>
      ))}
    </motion.div>
  );

  return (
    <Link
      to={`/work/${p.slug}`}
      aria-label={`Read the ${p.name} case study`}
      onPointerEnter={fine ? enter : undefined}
      onPointerMove={fine ? move : undefined}
      onPointerLeave={() => setOver(false)}
      className={`relative block overflow-hidden rounded-[24px] bg-tile ${fine ? 'cursor-none' : ''}`}
    >
      {/* md and up: the exact 1248 × 672 composition, scaled to fit */}
      <div className="hidden md:block">
        <ScaleBox width={1248} height={672}>
          {web || phones}
        </ScaleBox>
      </div>
      {/* small screens: swipe through the phones at full size */}
      {p.web && (
        <div className="px-4 pt-5 md:hidden">
          <BrowserFrame s={p.web.desktop} url={p.web.url} alt={`${p.name}: ${p.web.caption}`} />
        </div>
      )}
      <div className="no-scrollbar flex snap-x snap-mandatory gap-8 overflow-x-auto px-6 pb-8 pt-8 md:hidden">
        {p.screens.map((s, i) => (
          <div key={s.src} className="flex shrink-0 snap-center flex-col gap-[60px]">
            <IPhone src={s.src} alt={`${p.name}: ${s.caption}`} float={i} />
            <Caption num={`0${i + 1}`}>{s.caption}</Caption>
          </div>
        ))}
      </div>

      {fine && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-10"
          style={{ x, y }}
        >
          <motion.span
            className="flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-text px-4 py-2.5 text-[14px] font-medium leading-[normal] text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
            initial={false}
            animate={{ opacity: over ? 1 : 0, scale: over ? 1 : 0.6 }}
            transition={{ duration: dur.fast, ease }}
          >
            Read case study <span>→</span>
          </motion.span>
        </motion.span>
      )}
    </Link>
  );
}

function ProjectBlock({ p }: { p: Project }) {
  return (
    <article className="pt-10 pb-[91px]">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Reveal className="flex items-center gap-2.5 font-gmono text-[12px] leading-[normal] tracking-[0.04em]">
            <span className="font-medium text-text">{p.num}</span>
            {p.dot ? <img src={p.dot} alt="" width={6} height={6} /> : <span className="size-1.5 rounded-full" style={{ backgroundColor: p.accent }} />}
            <span className="text-hint">{p.meta}</span>
          </Reveal>
          <Reveal as="h3" delay={0.05} className="-ml-0.5 mt-[17px] text-[40px] font-semibold leading-[normal] tracking-[-0.03em] text-text">
            {p.name}
          </Reveal>
          <RevealWords delay={0.1} text={p.desc} className="mt-3 max-w-[620px] text-[18px] leading-[1.5] text-sub sm:text-[20px]" />
        </div>
        <Reveal delay={0.15} className="sm:mt-11">
          <Button to={`/work/${p.slug}`} arrow="→">
            Read case study
          </Button>
        </Reveal>
      </div>

      <Reveal className="mt-8">
        <ScreensPanel p={p} />
      </Reveal>

      <Reveal className="mt-4 flex flex-col gap-2 rounded-2xl border border-line bg-white px-6 py-5 leading-[normal] md:flex-row md:items-center md:gap-5">
        <p className="shrink-0 font-gmono text-[11px] font-medium tracking-[0.04em] text-brand">KEY DECISION</p>
        <p className="text-[16px] font-medium text-text sm:text-[17px]">{p.call}</p>
      </Reveal>
    </article>
  );
}

export function Projects() {
  return (
    <div className={container}>
      {PROJECTS.map((p) => (
        <ProjectBlock key={p.slug} p={p} />
      ))}
    </div>
  );
}
