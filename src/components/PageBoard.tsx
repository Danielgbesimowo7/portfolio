import { motion } from 'motion/react';
import { useRef, useState, useSyncExternalStore } from 'react';
import { dur, ease } from '../lib/motion';
import { scrollToY } from '../lib/lenis';

/* ── A full landing page, laid out on a board ─────────────────────────────
 * No scrolling inside frames: the whole page is shown at once, the way designers present a
 * landing page. Two views:
 *   · Overview: the desktop page cut in two and set side by side, so its length reads at a glance
 *   · Desktop + mobile: the desktop page straight down, with its mobile design beside it
 * The board opens at a comfortable height with a "View full page" control, so the home page
 * doesn't become a 5,000px wall. On phones there's one page at a time, Desktop or Mobile.
 */

export type Site = {
  name: string;
  url: string;
  desktop: string;
  /** desktop screenshot height ÷ width */
  dRatio: number;
  mobile?: string;
  mRatio?: number;
  /** where to cut the desktop page for the overview: a gap between sections, as a fraction of its height */
  split?: number;
};

type View = 'overview' | 'pair' | 'desktop' | 'mobile';

const mdQuery = '(min-width: 768px)';
const subscribeMd = (cb: () => void) => {
  const mq = window.matchMedia(mdQuery);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const useMd = () => useSyncExternalStore(subscribeMd, () => window.matchMedia(mdQuery).matches, () => true);

const sheet = 'overflow-hidden rounded-[12px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_24px_48px_-30px_rgba(0,0,0,0.3)]';

/** one slice of a full-page screenshot: from `from` to `to` (fractions of its height) */
function Slice({ src, ratio, from = 0, to = 1, alt }: { src: string; ratio: number; from?: number; to?: number; alt: string }) {
  const part = to - from;
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: `1 / ${ratio * part}` }}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        className="absolute left-0 top-0 w-full max-w-none"
        style={{ transform: `translateY(${(-from / 1) * 100}%)` }}
      />
    </div>
  );
}

function Segmented({ value, options, onChange, label }: { value: View; options: [View, string][]; onChange: (v: View) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex rounded-full bg-white p-1 shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">
      {options.map(([v, text]) => (
        <button
          key={v}
          role="tab"
          aria-selected={value === v}
          onClick={() => onChange(v)}
          className="relative rounded-full px-3.5 py-1.5 text-[13px] font-medium leading-[normal] transition-colors duration-300 sm:px-4"
        >
          {value === v && <motion.span layoutId={`seg-${label}`} className="absolute inset-0 rounded-full bg-text" transition={{ duration: dur.base, ease }} />}
          <span className={`relative ${value === v ? 'text-white' : 'text-sub hover:text-text'}`}>{text}</span>
        </button>
      ))}
    </div>
  );
}

export function PageBoard({ site }: { site: Site }) {
  const md = useMd();
  const board = useRef<HTMLDivElement>(null);
  const [wideView, setWideView] = useState<View>('overview');
  const [narrowView, setNarrowView] = useState<View>('desktop');
  const [open, setOpen] = useState(false);
  const view = md ? wideView : narrowView;
  const closed = md ? 760 : 560;

  const toggle = () => {
    if (open) {
      // closing a very tall board: bring its top back into view first
      const el = board.current;
      if (el && el.getBoundingClientRect().top < 0) scrollToY(el.getBoundingClientRect().top + window.scrollY - 96);
    }
    setOpen((o) => !o);
  };

  const wideOptions: [View, string][] = site.mobile ? [['overview', 'Overview'], ['pair', 'Desktop + mobile']] : [['overview', 'Overview']];
  const narrowOptions: [View, string][] = site.mobile ? [['desktop', 'Desktop'], ['mobile', 'Mobile']] : [['desktop', 'Desktop']];

  return (
    <div ref={board} className="overflow-hidden rounded-[24px] bg-tile">
      <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
        <p className="font-gmono text-[11px] leading-[normal] tracking-[0.04em] text-hint">
          {site.url.toUpperCase()}<span className="hidden sm:inline"> · FULL PAGE</span>
        </p>
        {(md ? wideOptions : narrowOptions).length > 1 && (
          <Segmented
            label={`${site.name} page view`}
            value={view}
            options={md ? wideOptions : narrowOptions}
            onChange={(v) => (md ? setWideView(v) : setNarrowView(v))}
          />
        )}
      </div>

      <motion.div
        className="relative overflow-hidden"
        initial={false}
        animate={{ height: open ? 'auto' : closed }}
        transition={{ duration: dur.slow, ease }}
      >
        <div className="p-4 sm:p-6 lg:p-10">
          {view === 'overview' && (
            <div className="grid grid-cols-2 items-start gap-5 lg:gap-8">
              <div className={sheet}>
                <Slice src={site.desktop} ratio={site.dRatio} from={0} to={site.split ?? 0.5} alt={`The ${site.name} landing page, top half`} />
              </div>
              {/* the second half starts lower, so the two read as one page folded in two */}
              <div className={`${sheet} mt-16 lg:mt-24`}>
                <Slice src={site.desktop} ratio={site.dRatio} from={site.split ?? 0.5} to={1} alt={`The ${site.name} landing page, bottom half`} />
              </div>
            </div>
          )}
          {view === 'pair' && site.mobile && site.mRatio && (
            <div className="grid grid-cols-[minmax(0,3.3fr)_minmax(0,1fr)] items-start gap-5 lg:gap-8">
              <div className={sheet}>
                <Slice src={site.desktop} ratio={site.dRatio} alt={`The ${site.name} landing page on desktop`} />
              </div>
              <div className={`${sheet} rounded-[20px]`}>
                <Slice src={site.mobile} ratio={site.mRatio} alt={`The ${site.name} landing page on mobile`} />
              </div>
            </div>
          )}
          {view === 'desktop' && (
            <div className={sheet}>
              <Slice src={site.desktop} ratio={site.dRatio} alt={`The ${site.name} landing page on desktop`} />
            </div>
          )}
          {view === 'mobile' && site.mobile && site.mRatio && (
            <div className={`${sheet} mx-auto max-w-[300px] rounded-[20px]`}>
              <Slice src={site.mobile} ratio={site.mRatio} alt={`The ${site.name} landing page on mobile`} />
            </div>
          )}
        </div>

        {/* the fold: a soft fade and one clear control */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-6 pt-28 transition-opacity duration-500 ${open ? 'opacity-0' : 'opacity-100'}`}
          style={{ background: 'linear-gradient(to bottom, transparent, var(--color-tile) 78%)' }}
        />
      </motion.div>

      <div className={`flex justify-center pb-6 ${open ? 'pt-0' : '-mt-[76px] pt-0'} relative`}>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          className="inline-flex items-center gap-2 rounded-full bg-text px-5 py-3 text-[14px] font-medium leading-[normal] text-white shadow-[0_10px_24px_-10px_rgba(0,0,0,0.4)] transition-transform duration-300 ease-soft hover:-translate-y-0.5 active:scale-[0.97]"
        >
          {open ? 'Show less' : 'View full page'}
          <span aria-hidden className={`transition-transform duration-500 ease-soft ${open ? 'rotate-180' : ''}`}>
            ↓
          </span>
        </button>
      </div>
    </div>
  );
}
