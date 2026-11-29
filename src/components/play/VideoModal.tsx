import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { dur, ease } from '../../lib/motion';
import { setScrollLocked } from '../../lib/lenis';

export type Film = { src: string; title: string; sub: string };

export type OpenFilm = { id: string; film: Film; from: number; poster?: string };

/**
 * Full-screen player for the product films. It grows out of the card it was opened from
 * (shared `layoutId`), starts at the card's current time, and reports its own time back on
 * close so the card can carry on from there. Esc, the close button or the backdrop dismiss it.
 */
export function VideoModal({ open, onClose }: { open: OpenFilm | null; onClose: (time: number) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const latest = useRef(onClose);
  useEffect(() => {
    latest.current = onClose;
  }, [onClose]);

  const close = () => latest.current(videoRef.current?.currentTime ?? open?.from ?? 0);

  useEffect(() => {
    if (!open) return;
    setScrollLocked(true);
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') latest.current(videoRef.current?.currentTime ?? open.from);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      setScrollLocked(false);
      window.removeEventListener('keydown', onKey);
      prev?.focus({ preventScroll: true });
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="film"
          role="dialog"
          aria-modal="true"
          aria-label={open.film.title}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-10"
        >
          <motion.button
            type="button"
            aria-label="Close"
            tabIndex={-1}
            onClick={close}
            className="absolute inset-0 cursor-default bg-[#0b0b0c]/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: dur.base, ease }}
          />
          <div className="relative w-full max-w-[1200px]">
            <motion.div
              className="mb-3 flex items-end justify-between gap-4 text-white"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, transition: { duration: dur.base, ease, delay: 0.15 } }}
              exit={{ opacity: 0, transition: { duration: dur.fast } }}
            >
              <div className="leading-[normal]">
                <p className="text-[18px] font-medium">{open.film.title}</p>
                <p className="mt-1 text-[14px] text-white/60">{open.film.sub}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 text-[18px] text-white transition-[transform,background-color] duration-300 ease-soft hover:rotate-90 hover:bg-white/20"
                aria-label="Close video"
              >
                ✕
              </button>
            </motion.div>
            {/* same layoutId as the card, so the player expands out of it */}
            <motion.div
              layoutId={`film-${open.id}`}
              className="relative aspect-video w-full overflow-hidden bg-black shadow-[0_30px_80px_rgba(0,0,0,0.45)]"
              style={{ borderRadius: 18 }}
              transition={{ duration: dur.base, ease }}
            >
              <video
                ref={videoRef}
                src={open.film.src}
                poster={open.poster}
                controls
                playsInline
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  v.currentTime = Math.min(open.from, v.duration - 0.1);
                  v.play().catch(() => {});
                }}
                className="absolute inset-0 size-full object-contain"
              />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
