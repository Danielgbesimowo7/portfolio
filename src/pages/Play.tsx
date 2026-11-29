import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { dur, ease, Reveal } from '../lib/motion';
import { ScaleBox } from '../components/ScaleBox';
import { container } from '../components/landing/ui';
import { ScrollWords } from '../components/landing/ScrollWords';
import { RevealWords } from '../components/landing/RevealWords';
import { LandingFooter } from '../components/landing/Contact';
import { VideoModal, type OpenFilm } from '../components/play/VideoModal';
import { CoverViewer } from '../components/play/CoverViewer';
import { Exhibition } from '../components/play/Exhibition';
import { ITEMS, TAG, type Item, type Kind } from '../components/play/items';
import { FilmCard } from '../components/play/FilmCard';

type Filter = 'all' | Kind | 'live';

const TABS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'landing', label: 'Landing pages' },
  { id: 'app', label: 'App screens' },
  { id: 'motion', label: 'Motion' },
  { id: 'live', label: 'Live' },
];

function count(f: Filter) {
  if (f === 'live') return null;
  return f === 'all' ? ITEMS.length : ITEMS.filter((i) => i.kind === f).length;
}

type FilmState = { open: OpenFilm | null; resume: Record<string, number> };

function Card({
  item,
  films,
  onOpen,
  onView,
}: {
  item: Item;
  films: FilmState;
  onOpen: (o: OpenFilm) => void;
  onView: (item: Item) => void;
}) {
  const w = item.wide ? 1248 : 612;
  const h = item.wide ? 560 : 380;
  const inner = (
    <button
      type="button"
      onClick={() => onView(item)}
      aria-label={`View ${item.title}`}
      className={`block w-full overflow-hidden text-left ${item.wide ? 'rounded-[24px]' : 'rounded-[20px]'}`}
    >
      <div className="transition-transform duration-700 ease-soft group-hover/card:scale-[1.015]">
        <ScaleBox width={w} height={h}>
          {item.cover}
        </ScaleBox>
      </div>
    </button>
  );
  return (
    <div className="group/card">
      {item.film ? (
        <FilmCard
          id={item.id}
          film={item.film}
          cover={item.cover}
          light={item.lightPill}
          open={films.open?.id === item.id}
          resumeAt={films.resume[item.id] ?? null}
          onOpen={(from, poster) => onOpen({ id: item.id, film: item.film!, from, poster })}
        />
      ) : (
        inner
      )}
      <div className="mt-[18px] flex items-start justify-between gap-4">
        <div className="min-w-0 leading-[normal]">
          <p className="text-[18px] font-medium text-text sm:text-[20px]">{item.title}</p>
          <p className="mt-2.5 text-[15px] text-sub">{item.sub}</p>
        </div>
        <span className="shrink-0 rounded-full border border-line bg-white px-[13px] py-[8px] font-gmono text-[11px] leading-[normal] text-sub">
          {TAG[item.kind]}
        </span>
      </div>
    </div>
  );
}

function LiveCard() {
  return (
    <div className="flex flex-col gap-5 rounded-[20px] border border-dashed border-[#d6d6d3] px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-10">
      <div>
        <p className="flex items-center gap-2.5 font-gmono text-[12px] font-medium leading-[normal] tracking-[0.06em] text-live">
          <motion.span
            className="size-2.5 rounded-full bg-live"
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          LIVE WEBSITES
        </p>
        <p className="mt-4 max-w-[900px] text-[16px] leading-[1.55] text-sub sm:text-[18px]">
          Vanta’s landing page is being built in React and shipped on Vercel.
          <br className="hidden sm:block" /> It lands here, clickable, the day it goes live.
        </p>
      </div>
      <span className="w-fit shrink-0 rounded-full border border-[#cfe9d8] bg-[#f1faf4] px-5 py-3.5 font-gmono text-[12px] font-medium leading-[normal] text-live">
        SOON
      </span>
    </div>
  );
}

type View = 'exhibit' | 'index';

/** The Exhibition needs room and motion; phones and reduced-motion visitors get the Index. */
function useCanExhibit() {
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setWide(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return wide && !reduce;
}

function ViewSwitch({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <LayoutGroup id="play-view">
      <div role="tablist" aria-label="How to browse" className="flex w-fit rounded-full border border-line bg-white p-1">
        {(
          [
            ['exhibit', 'Exhibition'],
            ['index', 'Index'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={view === id}
            onClick={() => onChange(id)}
            className={`relative rounded-full px-4 py-2 text-[14px] font-medium leading-[normal] transition-colors duration-300 ${view === id ? 'text-white' : 'text-sub hover:text-text'}`}
          >
            {view === id && <motion.span layoutId="play-view-pill" className="absolute inset-0 rounded-full bg-text" transition={{ duration: dur.base, ease }} />}
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>
    </LayoutGroup>
  );
}

export function Play() {
  const canExhibit = useCanExhibit();
  const [view, setView] = useState<View>('exhibit');
  const exhibit = canExhibit && view === 'exhibit';
  const [viewing, setViewing] = useState<Item | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [newestFirst, setNewestFirst] = useState(true);
  const [films, setFilms] = useState<FilmState>({ open: null, resume: {} });
  const openFilm = useCallback((o: OpenFilm) => setFilms((f) => ({ ...f, open: o })), []);
  // the card picks up from wherever the full player was when it closed
  const closeFilm = useCallback(
    (time: number) => setFilms((f) => (f.open ? { open: null, resume: { ...f.resume, [f.open.id]: time } } : f)),
    [],
  );

  useEffect(() => {
    document.title = 'Play — Daniel Gbesimowo';
    return () => {
      document.title = 'Daniel Gbesimowo — Product Designer';
    };
  }, []);

  const items = useMemo(() => {
    const list = filter === 'all' ? ITEMS : filter === 'live' ? [] : ITEMS.filter((i) => i.kind === filter);
    return newestFirst ? list : [...list].reverse();
  }, [filter, newestFirst]);

  return (
    <div data-nav="play" className="bg-paper text-text">
      <main className={`${container} pt-[160px] sm:pt-[200px] ${exhibit ? 'pb-0' : 'pb-24'}`}>
        <Reveal as="p" className="font-gmono text-[12px] leading-[normal] tracking-[0.04em] text-hint">
          PLAY
        </Reveal>
        <div className="mt-3.5 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <ScrollWords
            as="h1"
            offset={['start 0.95', 'start 0.35']}
            segments={['Everything that isn’t\na case study.']}
            className="max-w-[760px] text-[clamp(44px,5vw,72px)] font-medium leading-[1.04] tracking-[-0.03em] text-text"
          />
          <RevealWords
            onMount
            delay={0.2}
            text="Landing pages, App Store screenshots, motion and the sites I’ve shipped. Smaller pieces, still designed end to end."
            className="max-w-[460px] text-[17px] leading-[1.45] text-sub sm:text-[18px] lg:mt-5"
          />
        </div>

        {canExhibit && (
          <Reveal delay={0.15} className="mt-14 flex items-center justify-between lg:mt-[72px]">
            <p className="font-gmono text-[12px] leading-[normal] tracking-[0.04em] text-hint">
              {exhibit ? `${ITEMS.length + 1} PIECES · A WALK-THROUGH` : 'ALL PIECES · FILTERABLE'}
            </p>
            <ViewSwitch view={view} onChange={setView} />
          </Reveal>
        )}

        {!exhibit && (
          <>
        {/* filters */}
        <Reveal delay={0.15} className={`flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between ${canExhibit ? 'mt-8' : 'mt-14 lg:mt-[92px]'}`}>
          <LayoutGroup id="play-tabs">
            <div role="tablist" aria-label="Filter work" className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 sm:mx-0 sm:px-0">
              {TABS.map((t) => {
                const on = filter === t.id;
                const n = count(t.id);
                return (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={on}
                    onClick={() => setFilter(t.id)}
                    className={`relative flex shrink-0 items-center gap-2.5 rounded-full border px-5 py-3.5 text-[15px] font-medium leading-[normal] transition-[border-color,transform] duration-300 ease-soft active:scale-[0.97] ${
                      on ? 'border-text text-white' : 'border-line bg-white text-text hover:border-[#d6d6d3]'
                    }`}
                  >
                    {on && (
                      <motion.span layoutId="play-tab" className="absolute inset-0 rounded-full bg-text" transition={{ duration: dur.base, ease }} />
                    )}
                    <span className="relative">{t.label}</span>
                    {n !== null ? (
                      <span className={`relative font-gmono text-[12px] ${on ? 'text-[#8a8a8a]' : 'text-hint'}`}>{n}</span>
                    ) : (
                      <span className="relative font-gmono text-[12px] text-live">SOON</span>
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
          <button
            type="button"
            onClick={() => setNewestFirst((v) => !v)}
            className="group/sort flex w-fit items-center gap-2 whitespace-pre text-[15px] leading-[normal] text-sub hover:text-text"
          >
            {newestFirst ? 'Newest first' : 'Oldest first'}
            <motion.span animate={{ rotate: newestFirst ? 0 : 180 }} transition={{ duration: dur.base, ease }}>
              ↓
            </motion.span>
          </button>
        </Reveal>

        {/* grid */}
        <motion.div layout className="mt-14 grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 md:gap-y-[62px]">
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                className={item.wide ? 'md:col-span-2' : ''}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: dur.base, ease }}
              >
                <Card item={item} films={films} onOpen={openFilm} onView={setViewing} />
              </motion.div>
            ))}
            {(filter === 'all' || filter === 'live') && (
              <motion.div
                key="live"
                layout
                className="md:col-span-2"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: dur.base, ease }}
              >
                <LiveCard />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
          </>
        )}
      </main>
      {exhibit && <Exhibition items={ITEMS} films={films} onOpenFilm={openFilm} onOpenCover={setViewing} />}
      <LandingFooter />
      <VideoModal open={films.open} onClose={closeFilm} />
      <CoverViewer item={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}
