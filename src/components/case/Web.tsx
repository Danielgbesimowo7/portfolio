import { motion, useReducedMotion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';
import { fadeUp, stagger } from '../../lib/motion';
import { screen } from '../../lib/screens';
import { ScaleBox } from '../ScaleBox';
import { IPhone } from '../landing/IPhone';
import { Caption } from '../landing/ui';

/* ── Web case-study pieces ────────────────────────────────────────────────
 * Browser frames and mixed browser + phone plates for a product that lives on the web.
 * Full-page screenshots sit inside a fixed browser viewport; on a mouse, hovering the
 * frame scrolls the page slowly from top to bottom, like a visitor would.
 */

/** natural size of each full-page screenshot, so tall pages know they can scroll */
const DIMS: Record<string, [number, number]> = {
  cs_d_home: [1440, 2400],
  cs_d_shop: [1440, 2400],
  cs_d_search: [1440, 960],
  cs_d_acc: [1440, 960],
  cs_d_rule7: [1440, 2238],
  cs_d_dispute: [1440, 1212],
  cs_d_admin: [1440, 1948],
  cs_d_bulk: [1440, 960],
  cs_d_pending: [1440, 1914],
  cs_d_con: [1440, 2692],
  cs_d_ds: [1440, 2985],
  cs_d_index: [1440, 2400],
  cs_b_signup: [1440, 707],
  cs_b_home: [1440, 1851],
  cs_b_checkout: [1440, 733],
};

export const plateTone = { background: 'color-mix(in srgb, var(--accent) 5%, #f3f2f0)' } as CSSProperties;

export function BrowserFrame({
  s,
  url,
  ratio = 1440 / 900,
  alt,
  hint = false,
  className = '',
}: {
  /** show the "Hover to scroll" pill (on a mouse, for pages taller than the frame) */
  hint?: boolean;
  s: string;
  url: string;
  /** viewport width / height */
  ratio?: number;
  alt: string;
  className?: string;
}) {
  const [w, h] = DIMS[s] ?? [1440, 900];
  const extra = h / w - 1 / ratio; // how much page is hidden below the fold, in widths
  const scrolls = extra > 0.08;
  // slow enough to read: roughly 2.4s per viewport of hidden page
  const d = `${Math.min(9, Math.max(1.6, extra * ratio * 2.4)).toFixed(1)}s`;
  return (
    <div
      className={`group/bf relative overflow-hidden rounded-[14px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_30px_60px_-30px_rgba(0,0,0,0.3)] ${className}`}
    >
      <div className="relative flex h-[30px] items-center gap-1.5 border-b border-line bg-[#fbfbfa] px-3">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-2 rounded-full bg-[#e0e0dd]" />
        ))}
        <span className="absolute left-1/2 top-1/2 max-w-[70%] -translate-x-1/2 -translate-y-1/2 truncate whitespace-nowrap rounded-full bg-tile px-3 py-[3px] font-gmono text-[10px] leading-[normal] text-hint">
          {url}
        </span>
      </div>
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: ratio }}>
        <img
          src={screen(s)}
          alt={alt}
          loading="lazy"
          draggable={false}
          className={`absolute inset-0 size-full max-w-none object-cover object-top ${
            scrolls ? '[transition:object-position_1s_cubic-bezier(0.22,1,0.36,1)] [@media(pointer:fine)]:group-hover/bf:object-bottom [@media(pointer:fine)]:group-hover/bf:[transition-duration:var(--d)] [@media(pointer:fine)]:group-hover/bf:[transition-timing-function:linear]' : ''
          }`}
          style={{ '--d': d } as CSSProperties}
        />
        {scrolls && hint && (
          <span className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-1.5 rounded-full bg-text/85 px-3 py-1.5 text-[11px] font-medium leading-[normal] text-white backdrop-blur transition-opacity duration-300 group-hover/bf:opacity-0 [@media(pointer:fine)]:flex">
            Hover to scroll <span aria-hidden>↓</span>
          </span>
        )}
      </div>
    </div>
  );
}

/** A grey plate holding an art-directed composition: exact on md+, a simple stack on phones. */
export function Plate({ w, h, label, children, mobile }: { w: number; h: number; label: string; children: ReactNode; mobile: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[24px]" style={plateTone} role="group" aria-label={label}>
      <div className="hidden md:block">
        <ScaleBox width={w} height={h}>
          <motion.div
            className="relative"
            style={{ width: w, height: h }}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-10% 0px' }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: stagger * 2 } } }}
          >
            {children}
          </motion.div>
        </ScaleBox>
      </div>
      <div className="md:hidden">{mobile}</div>
    </div>
  );
}

/** an absolutely placed item inside a Plate, revealed in turn */
export function At({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <motion.div variants={fadeUp} className="absolute" style={{ left: x, top: y }}>
      {children}
    </motion.div>
  );
}

/** the phone-sized fallback: browsers full width, phones in a swipeable row */
export function MobileStack({ desktops, phones, url }: { desktops: { s: string; caption?: string }[]; phones: { s: string; caption?: string }[]; url: string }) {
  return (
    <div className="flex flex-col gap-6 py-5">
      {desktops.map((d) => (
        <div key={d.s} className="px-4">
          <BrowserFrame s={d.s} url={url} alt={d.caption ?? ''} />
          {d.caption && <Caption num="" className="mt-3 whitespace-normal">{d.caption}</Caption>}
        </div>
      ))}
      {phones.length > 0 && (
        <div className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4">
          {phones.map((p) => (
            <div key={p.s} className="flex shrink-0 snap-center flex-col gap-[48px]">
              <IPhone src={screen(p.s)} alt={p.caption ?? ''} width={190} />
              {p.caption && <Caption num="">{p.caption}</Caption>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** a phone with the site's idle float, unless motion is reduced */
export function Phone({ s, alt, width, float }: { s: string; alt: string; width: number; float?: number }) {
  const reduce = useReducedMotion();
  return <IPhone src={screen(s)} alt={alt} width={width} float={reduce ? undefined : float} />;
}
