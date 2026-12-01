import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { dur, ease, Reveal } from '../../lib/motion';
import { screen } from '../../lib/screens';
import { ScaleBox } from '../ScaleBox';
import { IPhone } from './IPhone';
import { SectionHead, container } from './ui';
import thumbGadar from '../../assets/v2/as_g1.webp';
import thumbReva from '../../assets/v2/as_r1.webp';
import thumbVanta from '../../assets/v2/as_v1.webp';

const FILMS = [
  { id: 'gadar', name: 'Gadar', sub: 'From group chat to plan', src: '/videos/gadar-film.mp4', thumb: thumbGadar, accent: '#ff5a43' },
  { id: 'reva', name: 'Reva', sub: 'Revenue that explains itself', src: '/videos/reva-film.mp4', thumb: thumbReva, accent: '#3d7bff' },
  { id: 'vanta', name: 'Vanta', sub: 'Money in sync', src: '/videos/vanta-film.mp4', thumb: thumbVanta, accent: '#27a936' },
];

const fmt = (s: number) => {
  const t = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/** The designed Gadar poster ("Find." behind a phone), shown before the first film starts. */
function Poster() {
  return (
    <div className="relative h-[702px] w-[1248px] overflow-hidden bg-[#f6f5f3]">
      <p aria-hidden className="absolute left-[80px] top-[3px] whitespace-nowrap text-[520px] font-semibold leading-[1.2] tracking-[-0.05em] text-[#ff5a43]">
        Find.
      </p>
      <div className="absolute left-[484px] top-[60px]">
        <IPhone src={screen('g_explore')} alt="" width={280} />
      </div>
    </div>
  );
}

/**
 * A playlist player for the three product films. It plays (muted) while on screen, runs the
 * films back to back like stories, and loops. Tabs switch films; the pill pauses and resumes.
 */
export function MotionWork() {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const inView = useInView(box, { amount: 0.4 });
  // nothing downloads until the player is a screen or so away, so the films never compete with the hero
  const near = useInView(box, { once: true, margin: '900px 0px' });
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false); // paused by the visitor
  const [started, setStarted] = useState(false); // first frame of any film has played
  const [time, setTime] = useState(0);
  const progress = useMotionValue(0);
  const width = useTransform(progress, (p) => `${p * 100}%`);
  const film = FILMS[idx];

  // play the active film while the player is on screen
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i === idx && inView && !paused && (!reduce || started)) v.play().catch(() => {});
      else v.pause();
    });
  }, [idx, inView, paused, reduce, started]);

  // smooth progress, read straight from the video every frame
  useAnimationFrame(() => {
    const v = videos.current[idx];
    if (v && v.duration) progress.set(v.currentTime / v.duration);
  });

  const select = (i: number) => {
    const v = videos.current[i];
    if (v) v.currentTime = 0;
    progress.set(0);
    setTime(0);
    setIdx(i);
    setPaused(false);
  };

  const toggle = () => {
    if (reduce && !started) {
      // with reduced motion nothing autoplays; the first press starts it
      setStarted(true);
      return;
    }
    setPaused((p) => !p);
  };

  const isPlaying = inView && !paused && (!reduce || started);
  const icon = isPlaying ? (
    <svg aria-hidden width="10" height="11" viewBox="0 0 10 11">
      <rect x="0.5" y="0.5" width="3" height="10" rx="1" fill="currentColor" />
      <rect x="6.5" y="0.5" width="3" height="10" rx="1" fill="currentColor" />
    </svg>
  ) : (
    <svg aria-hidden width="10" height="11" viewBox="0 0 10 11">
      <path d="M1 0.5 L9.5 5.5 L1 10.5 Z" fill="currentColor" />
    </svg>
  );

  return (
    <section className={`${container} pb-[104px]`}>
      <SectionHead
        num="04"
        label="Motion"
        size="md"
        title="Things that move *for a reason.*"
        desc="Three 24-second product films. Each one walks through the app the way someone would actually use it, from the first screen to the last."
      />

      <Reveal className="mt-[52px] sm:mt-[81px]">
        <div ref={box} className="relative aspect-video overflow-hidden rounded-[18px] bg-[#f6f5f3] md:rounded-[24px]">
          {/* designed poster until the first film is playing */}
          <motion.div className="absolute inset-0" animate={{ opacity: started ? 0 : 1 }} transition={{ duration: dur.slow, ease }}>
            <ScaleBox width={1248} height={702}>
              <Poster />
            </ScaleBox>
          </motion.div>

          {FILMS.map((f, i) => (
            <motion.video
              key={f.id}
              ref={(el) => {
                videos.current[i] = el;
              }}
              src={f.src}
              muted
              playsInline
              preload={!near ? 'none' : i === 0 ? 'auto' : 'metadata'}
              aria-label={`${f.name} product film`}
              onPlaying={() => setStarted(true)}
              onTimeUpdate={(e) => i === idx && setTime(e.currentTarget.currentTime)}
              onEnded={() => select((i + 1) % FILMS.length)}
              className="absolute inset-0 size-full object-cover"
              initial={false}
              animate={{ opacity: started && i === idx ? 1 : 0 }}
              transition={{ duration: dur.base, ease }}
            />
          ))}

          {/* now playing */}
          <div className="absolute left-7 top-7 hidden h-[38px] items-center gap-2.5 rounded-full border border-line bg-white px-[15px] font-gmono text-[12px] font-medium leading-[normal] tracking-[0.04em] text-text md:flex">
            <motion.span
              className="size-2 rounded-full"
              animate={{ backgroundColor: film.accent, opacity: isPlaying ? [1, 0.35, 1] : 1 }}
              transition={{ backgroundColor: { duration: dur.base }, opacity: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } }}
            />
            <span className="whitespace-pre">
              {'NOW PLAYING  ·  '}
              <motion.span key={film.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: dur.fast, ease }} className="inline-block">
                {film.name.toUpperCase()}
              </motion.span>
            </span>
          </div>

          {/* play / pause + time */}
          <button
            type="button"
            onClick={toggle}
            aria-label={isPlaying ? 'Pause film' : 'Play film'}
            className="absolute bottom-9 left-7 hidden h-9 items-center gap-3 rounded-full bg-text pl-4 pr-5 font-gmono text-[12px] font-medium tabular-nums leading-[normal] text-white transition-transform duration-300 ease-soft hover:scale-105 active:scale-95 md:flex"
          >
            {icon}
            {fmt(time)} / 0:24
          </button>

          {/* progress along the bottom */}
          <div className="absolute inset-x-0 bottom-0 h-1 bg-[#eae7e2]">
            <motion.div className="h-full" style={{ width, backgroundColor: film.accent }} />
          </div>
        </div>

        {/* phones: nothing sits on the film; the controls live in a bar underneath */}
        <div className="mt-3 rounded-[20px] border border-line bg-white p-3 md:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggle}
              aria-label={isPlaying ? 'Pause film' : 'Play film'}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-text text-white transition-transform duration-300 ease-soft active:scale-95"
            >
              {icon}
            </button>
            <div className="min-w-0 flex-1 leading-[normal]">
              <motion.p
                key={film.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: dur.fast, ease }}
                className="flex items-center gap-2 text-[16px] font-medium text-text"
              >
                <span className="size-1.5 rounded-full" style={{ backgroundColor: film.accent }} />
                {film.name}
              </motion.p>
              <p className="mt-1 truncate text-[13px] text-sub">{film.sub}</p>
            </div>
            <span className="shrink-0 font-gmono text-[12px] tabular-nums text-hint">
              {fmt(time)} / 0:24
            </span>
          </div>
          <div role="tablist" aria-label="Product films" className="mt-3 grid grid-cols-3 gap-2">
            {FILMS.map((f, i) => {
              const on = i === idx;
              return (
                <button
                  key={f.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => (on ? toggle() : select(i))}
                  className={`relative flex min-w-0 items-center gap-2 overflow-hidden rounded-[14px] p-1.5 pr-2 text-left transition-colors duration-300 ${on ? 'bg-[#f3f2ef]' : 'bg-transparent'}`}
                >
                  <img src={f.thumb} alt="" width={36} height={36} className={`size-9 shrink-0 rounded-[10px] object-cover transition-opacity duration-300 ${on ? '' : 'opacity-60'}`} />
                  <span className={`truncate text-[13px] font-medium leading-[normal] transition-colors duration-300 ${on ? 'text-text' : 'text-hint'}`}>{f.name}</span>
                  {on && (
                    <span className="absolute inset-x-2 bottom-1 h-[2px] overflow-hidden rounded-full bg-[#e4e2dd]">
                      <motion.span className="block h-full" style={{ width, backgroundColor: f.accent }} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {/* film tabs (md and up) */}
      <div role="tablist" aria-label="Product films" className="mt-6 hidden gap-6 md:grid md:grid-cols-3">
        {FILMS.map((f, i) => {
          const on = i === idx;
          return (
            <Reveal key={f.id} delay={i * 0.06}>
              <button
                role="tab"
                aria-selected={on}
                onClick={() => (on ? toggle() : select(i))}
                className={`relative flex w-full items-center gap-5 overflow-hidden rounded-[20px] border p-6 text-left transition-[background-color,box-shadow,transform] duration-500 ease-soft hover:-translate-y-0.5 ${
                  on ? 'border-line bg-white shadow-[0_8px_24px_rgba(0,0,0,0.06)]' : 'border-line bg-transparent hover:bg-white/60'
                }`}
              >
                <img src={f.thumb} alt="" width={64} height={64} className="size-16 shrink-0 rounded-2xl object-cover" />
                <span className="min-w-0 flex-1 leading-[normal]">
                  <span className={`block text-[20px] font-medium transition-colors duration-300 ${on ? 'text-text' : 'text-sub'}`}>{f.name}</span>
                  <span className={`mt-2 block truncate text-[15px] transition-colors duration-300 ${on ? 'text-sub' : 'text-hint'}`}>{f.sub}</span>
                </span>
                <span className="self-start pt-1 font-gmono text-[12px] text-hint">0:24</span>
                {on && (
                  <span className="absolute inset-x-0 bottom-0 h-1 bg-[#efefec]">
                    <motion.span className="block h-full" style={{ width, backgroundColor: f.accent }} />
                  </span>
                )}
              </button>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
