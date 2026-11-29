import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { dur, ease } from '../../lib/motion';
import { ScaleBox } from '../ScaleBox';
import type { Film } from './VideoModal';

const fmt = (s: number) => {
  const t = Math.max(0, Math.ceil(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/**
 * A product-film card that previews like a TikTok search grid: while at least half of it is on
 * screen the film plays silently in place (looping), and it pauses when scrolled away. Clicking
 * opens the full player from the exact same moment; closing hands the time back so the preview
 * carries on from there. The designed cover shows until the video is actually playing.
 */
export function FilmCard({
  id,
  film,
  cover,
  light = false,
  open,
  onOpen,
  resumeAt,
  active,
}: {
  id: string;
  film: Film;
  cover: ReactNode;
  /** light pill for dark covers */
  light?: boolean;
  /** this film is currently open in the player */
  open: boolean;
  onOpen: (from: number, poster?: string) => void;
  /** time to resume from after the player closes */
  resumeAt: number | null;
  /** overrides the on-screen check: the Exhibition previews only the piece in focus */
  active?: boolean;
}) {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState<number | null>(null);

  // play while half on screen
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.intersectionRatio >= 0.5), { threshold: [0, 0.5, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v || reduce) return;
    if ((active ?? visible) && !open) v.play().catch(() => {});
    else v.pause();
  }, [visible, active, open, reduce]);

  // pick up where the full player left off
  useEffect(() => {
    const v = video.current;
    if (v && resumeAt !== null && !open) v.currentTime = resumeAt;
  }, [resumeAt, open]);

  /** The frame on screen right now, so the full player can show it while it seeks. */
  const snapshot = (v: HTMLVideoElement) => {
    try {
      const c = document.createElement('canvas');
      c.width = v.videoWidth / 2;
      c.height = v.videoHeight / 2;
      c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.8);
    } catch {
      return undefined;
    }
  };

  const handleOpen = () => {
    const v = video.current;
    const live = v && !reduce && started;
    onOpen(live ? v.currentTime : 0, live ? snapshot(v) : undefined);
  };

  return (
    <button
      type="button"
      onClick={handleOpen}
      aria-label={`Play ${film.title}`}
      className="block w-full cursor-pointer text-left"
    >
      <motion.div
        ref={wrap}
        layoutId={`film-${id}`}
        className="relative overflow-hidden"
        style={{ borderRadius: 20 }}
        transition={{ duration: dur.base, ease }}
      >
        <div className="transition-transform duration-700 ease-soft group-hover/card:scale-[1.02]">
          <ScaleBox width={612} height={380}>
            {cover}
          </ScaleBox>
        </div>

        {!reduce && (
          <video
            ref={video}
            src={film.src}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            tabIndex={-1}
            onPlaying={() => {
              setPlaying(true);
              setStarted(true);
            }}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setLeft(e.currentTarget.duration - e.currentTarget.currentTime)}
            className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ease-soft ${started ? 'opacity-100' : 'opacity-0'}`}
          />
        )}

        {/* play / time-left pill, like a video grid */}
        <span
          className={`absolute bottom-[18px] left-5 flex h-[30px] origin-left items-center gap-2 rounded-full pl-3 pr-3.5 font-gmono text-[11px] font-medium tabular-nums leading-[normal] shadow-[0_2px_10px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-soft group-hover/card:scale-105 ${
            light && !playing ? 'bg-white text-text' : 'bg-text text-white'
          }`}
        >
          {playing ? (
            <span aria-hidden className="flex h-2.5 items-end gap-[2px]">
              {[0, 0.2, 0.4].map((d) => (
                <motion.span
                  key={d}
                  className="w-[2px] rounded-full bg-current"
                  animate={{ height: ['30%', '100%', '45%', '80%', '30%'] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut', delay: d }}
                />
              ))}
            </span>
          ) : (
            <svg aria-hidden width="9" height="9" viewBox="0 0 9 9">
              <path d="M1 0.5 L8.5 4.5 L1 8.5 Z" fill="currentColor" />
            </svg>
          )}
          {left !== null && playing ? fmt(left) : '0:24'}
        </span>
      </motion.div>
    </button>
  );
}
