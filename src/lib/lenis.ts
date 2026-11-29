import Lenis from 'lenis';
import { useEffect } from 'react';

let instance: Lenis | null = null;

/** Smooth scroll for the whole site. Skipped entirely for reduced-motion users. */
export function useLenis() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 3) });
    instance = lenis;
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      instance = null;
    };
  }, []);
}

/** Scrolls to an element (smoothly) or jumps to the top, going through Lenis when it is running. */
export function scrollToTarget(target: HTMLElement | 'top', { immediate = false } = {}) {
  if (instance) {
    // the page may have just changed underneath; re-measure before scrolling
    instance.resize();
    // Lenis ignores CSS scroll-margin, so pass it along as an offset
    const offset = target === 'top' ? 0 : -parseFloat(getComputedStyle(target).scrollMarginTop || '0');
    instance.scrollTo(target === 'top' ? 0 : target, { immediate, force: true, offset });
    return;
  }
  if (target === 'top') window.scrollTo({ top: 0, behavior: 'instant' });
  else target.scrollIntoView({ behavior: immediate ? 'instant' : 'smooth', block: 'start' });
}

/** Freezes page scrolling (e.g. while a lightbox is open). */
export function setScrollLocked(locked: boolean) {
  if (instance) {
    if (locked) instance.stop();
    else instance.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

/** Smoothly scrolls the page to an absolute Y position. */
export function scrollToY(y: number) {
  if (instance) instance.scrollTo(y, { force: true, duration: 1.4 });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}
