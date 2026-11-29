import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { dur, ease } from '../../lib/motion';
import { setScrollLocked } from '../../lib/lenis';
import { ScaleBox } from '../ScaleBox';
import { coverSize, TAG, type Item } from './items';

/** A large, calm viewer for the still pieces. Esc, the close button or the backdrop dismiss it. */
export function CoverViewer({ item, onClose }: { item: Item | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const latest = useRef(onClose);
  useEffect(() => {
    latest.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!item) return;
    setScrollLocked(true);
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && latest.current();
    window.addEventListener('keydown', onKey);
    return () => {
      setScrollLocked(false);
      window.removeEventListener('keydown', onKey);
      prev?.focus({ preventScroll: true });
    };
  }, [item]);

  const size = item ? coverSize(item) : { w: 1, h: 1 };

  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div key={item.id} role="dialog" aria-modal="true" aria-label={item.title} className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-10">
          <motion.button
            type="button"
            aria-label="Close"
            tabIndex={-1}
            onClick={() => latest.current()}
            className="absolute inset-0 cursor-default bg-paper/85 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: dur.base, ease }}
          />
          <motion.figure
            className="relative w-full"
            style={{ maxWidth: Math.min(1180, (size.w / size.h) * 600) }}
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: dur.slow, ease }}
          >
            <div className="overflow-hidden rounded-[24px] shadow-[0_50px_100px_-40px_rgba(0,0,0,0.45)]">
              <ScaleBox width={size.w} height={size.h} upscale>
                {item.cover}
              </ScaleBox>
            </div>
            <figcaption className="mt-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-[20px] font-medium text-text">{item.title}</p>
                <p className="mt-1.5 text-[15px] text-sub">{item.sub}</p>
              </div>
              <span className="shrink-0 rounded-full border border-line bg-white px-[13px] py-[8px] font-gmono text-[11px] leading-[normal] text-sub">{TAG[item.kind]}</span>
            </figcaption>
            <button
              ref={closeRef}
              type="button"
              onClick={() => latest.current()}
              className="absolute -top-14 right-0 rounded-full border border-line bg-white px-4 py-2.5 text-[14px] font-medium text-text transition-colors hover:border-[#d6d6d3]"
            >
              Close <span className="ml-1 font-gmono text-[11px] text-hint">ESC</span>
            </button>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
