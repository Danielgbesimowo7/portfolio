import { animate, motion, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls } from 'motion/react';
import { useRef } from 'react';
import { dur, ease } from '../../lib/motion';
import { screen } from '../../lib/screens';
import { IPhone } from '../landing/IPhone';
import desktopShot from '../../assets/v2/web_vanta_desktop.webp';
import mobileShot from '../../assets/v2/web_vanta_mobile.webp';
import browserDot from '../../assets/v2/browser-dot.svg';
import resolveDesktop from '../../assets/play/resolve-desktop.webp';
import resolveMobile from '../../assets/play/resolve-mobile.webp';
import asG1 from '../../assets/v2/as_g1.webp';
import asG2 from '../../assets/v2/as_g2.webp';
import asG3 from '../../assets/v2/as_g3.webp';
import asG4 from '../../assets/v2/as_g4.webp';
import asR1 from '../../assets/v2/as_r1.webp';
import asR2 from '../../assets/v2/as_r2.webp';
import asR3 from '../../assets/v2/as_r3.webp';
import asR4 from '../../assets/v2/as_r4.webp';
import asV1 from '../../assets/v2/as_v1.webp';
import asV2 from '../../assets/v2/as_v2.webp';
import asV3 from '../../assets/v2/as_v3.webp';
import asV4 from '../../assets/v2/as_v4.webp';

/*
 * Card covers for the Play page, each a fixed design composition (1248 × 560 or 612 × 380)
 * that the card scales to fit. Hover states are driven by the card's `group/card` class.
 */

const inView = { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '-10% 0px' } } as const;

/* ── Landing page ─────────────────────────────────────────────────────── */

const BROWSER_W = 860;
const VIEW_H = 467; // the browser window is cropped by the card's bottom edge
const PHONE_SCREEN_W = (220 * 240) / 244;
const PHONE_VIEW_H = (477 * 240) / 244;

type Site = {
  name: string;
  desktop: string;
  mobile: string;
  /** full-page screenshot height ÷ width */
  desktopRatio: number;
  mobileRatio: number;
};

const VANTA: Site = { name: 'Vanta', desktop: desktopShot, mobile: mobileShot, desktopRatio: 8114 / 1440, mobileRatio: 7794 / 430 };
const RESOLVE: Site = { name: 'Resolve', desktop: resolveDesktop, mobile: resolveMobile, desktopRatio: 9946 / 1440, mobileRatio: 14317 / 600 };

export const LandingCover = () => <SiteCover site={VANTA} />;
export const ResolveCover = () => <SiteCover site={RESOLVE} />;

/** A site in a browser and a phone. Hover: both pages scroll slowly down; leaving brings them back up. */
function SiteCover({ site }: { site: Site }) {
  const DESKTOP_H = BROWSER_W * site.desktopRatio;
  const MOBILE_H = PHONE_SCREEN_W * site.mobileRatio;
  const reduce = useReducedMotion();
  const p = useMotionValue(0);
  const ctrl = useRef<AnimationPlaybackControls | null>(null);
  const go = (to: number) => {
    ctrl.current?.stop();
    const d = to === 1 ? (1 - p.get()) * (site.desktopRatio * 5) : 0.9;
    ctrl.current = animate(p, to, to === 1 ? { duration: d, ease: 'linear' } : { duration: d, ease });
  };
  const desktopY = useTransform(p, (v) => -v * (DESKTOP_H - VIEW_H));
  const mobileY = useTransform(p, (v) => -v * (MOBILE_H - PHONE_VIEW_H));

  return (
    <div
      className="relative h-[560px] w-[1248px] bg-tile"
      onPointerEnter={(e) => e.pointerType === 'mouse' && !reduce && go(1)}
      onPointerLeave={() => go(0)}
    >
      <div className="absolute left-14 top-14 h-[504px] overflow-hidden rounded-t-[14px] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.06)]" style={{ width: BROWSER_W }}>
        <div className="relative h-9 bg-[#fafaf9]">
          {[16, 32, 48].map((left) => (
            <img key={left} src={browserDot} alt="" width={10} height={10} className="absolute top-[13px]" style={{ left }} />
          ))}
        </div>
        <div className="h-px bg-[#ededeb]" />
        <div className="relative overflow-hidden" style={{ height: VIEW_H }}>
          <motion.img
            src={site.desktop}
            alt={`The ${site.name} site on desktop`}
            loading="lazy"
            draggable={false}
            className="absolute left-0 top-0 w-full max-w-none"
            style={{ y: desktopY }}
          />
        </div>
      </div>
      <div className="absolute left-[956px] top-[70px]">
        <IPhone width={240}>
          <motion.img
            src={site.mobile}
            alt={`The ${site.name} site on mobile`}
            loading="lazy"
            draggable={false}
            className="absolute left-0 top-0 w-full max-w-none"
            style={{ y: mobileY }}
          />
        </IPhone>
      </div>
    </div>
  );
}

/* ── Motion covers ────────────────────────────────────────────────────── */

export function GadarFilmCover() {
  return (
    <div className="relative h-[380px] w-[612px] overflow-hidden bg-[#f6f5f3]">
      <motion.p
        {...inView}
        variants={{ hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: dur.slow, ease } } }}
        aria-hidden
        className="absolute left-[65px] top-[40px] text-[230px] font-semibold leading-[1.2] tracking-[-0.05em] text-[#ff5a43]"
      >
        Find.
      </motion.p>
      <div className="absolute left-[231px] top-[40px] transition-transform duration-500 ease-soft group-hover/card:-translate-y-2">
        <IPhone src={screen('g_explore')} alt="" width={150} />
      </div>
    </div>
  );
}

const CHART =
  'M 0 205 C 40 205 40 175 80 180 C 120 185 120 155 160 145 C 200 135 200 165 240 155 C 280 145 280 105 320 110 C 360 115 360 85 400 75 C 440 65 440 95 480 75 C 520 55 520 45 560 25 C 590 10 600 5 612 0';

export function RevaFilmCover() {
  return (
    <div className="relative h-[380px] w-[612px] overflow-hidden bg-[#0a0a0b]">
      <p className="absolute left-9 top-10 font-gmono text-[11px] leading-[normal] tracking-[0.06em] text-[#7c7c82]">TOTAL REVENUE · THIS WEEK</p>
      <p className="absolute left-8 top-[62px] text-[76px] font-medium leading-[1.3] tracking-[-0.04em] text-[#f4f4f2]">$12,540.80</p>
      {/* the line draws itself in, then the latest point keeps pulsing */}
      <motion.svg {...inView} aria-hidden className="absolute left-0 top-[170px] overflow-visible" width="612" height="205" viewBox="0 0 612 205">
        <motion.path
          d={CHART}
          fill="none"
          stroke="#3d7bff"
          strokeWidth="4"
          strokeLinecap="round"
          variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 1.4, ease } } }}
        />
      </motion.svg>
      <motion.span
        aria-hidden
        className="absolute left-[596px] top-[158px] size-4 rounded-full bg-[#3d7bff]"
        animate={{ scale: [1, 1.35, 1], opacity: [1, 0.75, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

const SPLIT = [
  { label: 'Essentials', pct: 40, color: '#27a936' },
  { label: 'Savings', pct: 25, color: '#7c5cff' },
  { label: 'Spending', pct: 20, color: '#ff9f1c' },
  { label: 'Buffer', pct: 15, color: '#3d7bff' },
];

const DONUT_R = 95;
const DONUT_C = 2 * Math.PI * DONUT_R;
/** Each segment's length and where it starts along the ring. */
const DONUT = SPLIT.map((s, i) => ({
  ...s,
  len: (s.pct / 100) * DONUT_C,
  start: (SPLIT.slice(0, i).reduce((a, x) => a + x.pct, 0) / 100) * DONUT_C,
}));

export function VantaFilmCover() {
  const C = DONUT_C;
  return (
    <div className="relative h-[380px] w-[612px] overflow-hidden bg-[#f4f5f2]">
      {/* the Smart Split donut fills segment by segment */}
      <motion.svg
        {...inView}
        aria-hidden
        className="absolute left-[60px] top-[70px] transition-transform duration-700 ease-soft group-hover/card:rotate-[8deg]"
        width="240"
        height="240"
        viewBox="0 0 240 240"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.18 } } }}
      >
        <g transform="rotate(-90 120 120)">
          {DONUT.map(({ label, color, len, start }) => (
              <motion.circle
                key={label}
                cx="120"
                cy="120"
                r={DONUT_R}
                fill="none"
                stroke={color}
                strokeWidth="50"
                strokeDasharray={`${len} ${C}`}
                strokeDashoffset={-start}
                variants={{
                  hidden: { strokeDasharray: `0 ${C}` },
                  show: { strokeDasharray: `${len} ${C}`, transition: { duration: 0.6, ease } },
                }}
              />
          ))}
        </g>
      </motion.svg>
      <p className="absolute left-[60px] top-[178px] w-[240px] text-center text-[22px] font-semibold leading-[normal] tracking-[-0.02em] text-text">$3,200.00</p>
      <ul className="absolute left-[352px] top-[110px] flex w-[200px] flex-col gap-[22px]">
        {SPLIT.map((s) => (
          <li key={s.label} className="flex items-center leading-[normal]">
            <span className="size-3.5 rounded-[4px]" style={{ backgroundColor: s.color }} />
            <span className="ml-3 text-[18px] font-medium text-text">{s.label}</span>
            <span className="ml-auto font-gmono text-[14px] text-[#86888a]">{s.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── App Store covers ─────────────────────────────────────────────────── */

const SHOTS = { gadar: [asG1, asG2, asG3, asG4], reva: [asR1, asR2, asR3, asR4], vanta: [asV1, asV2, asV3, asV4] };
const SHOT_BG = { gadar: '#fff1ec', reva: '#e9efff', vanta: '#eaf6ea' };
/** On hover the four shots fan out a little. */
const FAN = ['group-hover/card:-translate-x-2 group-hover/card:-rotate-2', 'group-hover/card:-translate-x-0.5 group-hover/card:-translate-y-1.5', 'group-hover/card:translate-x-0.5 group-hover/card:-translate-y-1.5', 'group-hover/card:translate-x-2 group-hover/card:rotate-2'];

export function AppStoreCover({ project }: { project: keyof typeof SHOTS }) {
  return (
    <motion.div
      {...inView}
      className="relative h-[380px] w-[612px] overflow-hidden"
      style={{ backgroundColor: SHOT_BG[project] }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
    >
      {SHOTS[project].map((src, i) => (
        <motion.div
          key={src}
          className="absolute"
          style={{ left: 37 + i * 138, top: i % 2 ? 70 : 42 }}
          variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: dur.slow, ease } } }}
        >
          <img
            src={src}
            alt=""
            loading="lazy"
            draggable={false}
            className={`h-[269px] w-[124px] rounded-[14px] object-cover shadow-[0_8px_20px_rgba(0,0,0,0.08)] transition-transform duration-500 ease-soft ${FAN[i]}`}
          />
        </motion.div>
      ))}
    </motion.div>
  );
}
