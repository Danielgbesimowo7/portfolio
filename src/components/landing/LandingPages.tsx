import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type AnimationPlaybackControls } from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Reveal, ease } from '../../lib/motion';
import { VANTA_SITE_URL } from '../../data/site';
import { ScaleBox } from '../ScaleBox';
import { IPhone } from './IPhone';
import { Button, Caption, SectionHead, container } from './ui';
import desktopShot from '../../assets/v2/web_vanta_desktop.webp';
import mobileShot from '../../assets/v2/web_vanta_mobile.webp';
import browserDot from '../../assets/v2/browser-dot.svg';

/* Frame and screenshot geometry, in design px. */
const BROWSER_W = 860;
const BROWSER_VIEW_H = 523;
const DESKTOP_H = (BROWSER_W * 8114) / 1440; // the 1440 × 8114 screenshot at 860 wide
const PHONE_SCREEN_W = (220 * 256) / 244;
const PHONE_VIEW_H = (477 * 256) / 244;
const MOBILE_H = (PHONE_SCREEN_W * 7794) / 430;

/** Seconds for the hover auto-scroll to travel the whole page — slow enough to actually read. */
const TRAVEL = 30;
/** One button press moves about 80% of the browser window. */
const STEP = (BROWSER_VIEW_H * 0.8) / (DESKTOP_H - BROWSER_VIEW_H);

/**
 * Shared scroll position (0 = top, 1 = bottom) for both screenshots, driven by hover
 * (slow, linear auto-scroll that pauses where you leave it) and by the up/down buttons.
 */
function useShotScroll() {
  const p = useMotionValue(0);
  const ctrl = useRef<AnimationPlaybackControls | null>(null);
  const [edge, setEdge] = useState<{ top: boolean; bottom: boolean }>({ top: true, bottom: false });

  useMotionValueEvent(p, 'change', (v) => {
    const top = v <= 0.001;
    const bottom = v >= 0.999;
    setEdge((e) => (e.top === top && e.bottom === bottom ? e : { top, bottom }));
  });

  const stop = () => ctrl.current?.stop();
  const auto = () => {
    stop();
    const left = 1 - p.get();
    if (left <= 0.001) return;
    ctrl.current = animate(p, 1, { duration: left * TRAVEL, ease: 'linear' });
  };
  const step = (dir: 1 | -1) => {
    stop();
    const to = Math.min(1, Math.max(0, p.get() + dir * STEP));
    ctrl.current = animate(p, to, { duration: 0.9, ease });
  };
  const toTop = () => {
    stop();
    ctrl.current = animate(p, 0, { duration: 1.4, ease });
  };

  useEffect(() => stop, []);
  return { p, edge, auto, stop, step, toTop };
}

type Scroll = ReturnType<typeof useShotScroll>;

/** Hover handlers for a frame: mouse only, so touch taps don't start the auto-scroll. */
const hoverProps = (s: Scroll) => ({
  onPointerEnter: (e: PointerEvent) => e.pointerType === 'mouse' && s.auto(),
  onPointerLeave: (e: PointerEvent) => e.pointerType === 'mouse' && s.stop(),
});

function Browser({ s }: { s: Scroll }) {
  const y = useTransform(s.p, (v) => -v * (DESKTOP_H - BROWSER_VIEW_H));
  return (
    <div
      {...hoverProps(s)}
      className="relative h-[560px] overflow-hidden rounded-[14px] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.06)]"
      style={{ width: BROWSER_W }}
    >
      <div className="relative h-9 bg-[#fafaf9]">
        {[16, 32, 48].map((left) => (
          <img key={left} src={browserDot} alt="" width={10} height={10} className="absolute top-[13px]" style={{ left }} />
        ))}
        <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-tile px-3.5 py-1 font-gmono text-[11px] leading-[normal] text-sub">
          vanta.app
        </span>
      </div>
      <div className="h-px bg-[#ededeb]" />
      <div className="relative overflow-hidden" style={{ height: BROWSER_VIEW_H }}>
        <motion.img
          src={desktopShot}
          alt="The Vanta marketing site at 1440px wide"
          loading="lazy"
          draggable={false}
          className="absolute left-0 top-0 w-full max-w-none"
          style={{ y }}
        />
      </div>
    </div>
  );
}

function Phone({ s }: { s: Scroll }) {
  const y = useTransform(s.p, (v) => -v * (MOBILE_H - PHONE_VIEW_H));
  return (
    <div {...hoverProps(s)}>
      <IPhone size="lg" float={0}>
        <motion.img
          src={mobileShot}
          alt="The Vanta marketing site at 430px wide"
          loading="lazy"
          draggable={false}
          className="absolute left-0 top-0 w-full max-w-none"
          style={{ y }}
        />
      </IPhone>
    </div>
  );
}

function RoundButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-9 place-items-center rounded-full border border-line bg-white text-[15px] text-text shadow-[0_2px_6px_rgba(0,0,0,0.04)] transition-[transform,opacity] duration-300 ease-soft hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-35"
    >
      {children}
    </button>
  );
}

/** Up / down controls plus a thin progress rail between them. */
function Controls({ s }: { s: Scroll }) {
  const fill = useTransform(s.p, [0, 1], [0, 1]);
  return (
    <div className="flex items-center gap-2.5">
      <RoundButton label="Scroll the screenshots up" onClick={() => (s.edge.bottom ? s.toTop() : s.step(-1))} disabled={s.edge.top}>
        ↑
      </RoundButton>
      <div aria-hidden className="relative h-[3px] w-16 overflow-hidden rounded-full bg-line">
        <motion.div className="absolute inset-0 origin-left rounded-full bg-text" style={{ scaleX: fill }} />
      </div>
      <RoundButton label="Scroll the screenshots down" onClick={() => s.step(1)} disabled={s.edge.bottom}>
        ↓
      </RoundButton>
    </div>
  );
}

/** On touch devices there is no hover, so the shots start drifting down once they come into view. */
function useAutoOnTouch(s: Scroll) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(hover: hover)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        s.auto();
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

export function LandingPages() {
  const s = useShotScroll();
  const ref = useAutoOnTouch(s);
  return (
    <section className={container}>
      <SectionHead
        num="04"
        label="Landing pages"
        size="md"
        title="Vanta, on the web."
        desc="The marketing site for Vanta. It has to explain a wallet, an exchange and Smart Split before anyone downloads anything."
        action={
          <Button to={VANTA_SITE_URL} size="sm" arrow="→">
            View landing page
          </Button>
        }
      />

      <Reveal className="mt-10 sm:mt-[52px]">
        <div ref={ref} className="overflow-hidden rounded-[24px] bg-tile">
          {/* md and up: browser and phone side by side, as in the design */}
          <div className="hidden md:block">
            <ScaleBox width={1248} height={700}>
              <div className="relative h-[700px] w-[1248px]">
                <div className="absolute left-14 top-14">
                  <Browser s={s} />
                </div>
                <div className="absolute left-[928px] top-[60px]">
                  <Phone s={s} />
                </div>
                <Caption num="01" className="absolute left-[60px] top-[644px]">
                  Desktop, 1440
                </Caption>
                <div className="absolute right-[332px] top-[633px]">
                  <Controls s={s} />
                </div>
                <Caption num="02" className="absolute left-[932px] top-[644px]">
                  Mobile, 430
                </Caption>
              </div>
            </ScaleBox>
          </div>

          {/* small screens: stacked */}
          <div className="flex flex-col gap-4 p-4 md:hidden">
            <ScaleBox width={BROWSER_W} height={560}>
              <Browser s={s} />
            </ScaleBox>
            <div className="flex items-center justify-between">
              <Caption num="01">Desktop, 1440</Caption>
              <Controls s={s} />
            </div>
            <div className="mt-6 flex justify-center pb-10">
              <Phone s={s} />
            </div>
            <Caption num="02">Mobile, 430</Caption>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
