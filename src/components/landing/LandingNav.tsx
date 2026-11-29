import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { dur, ease } from '../../lib/motion';
import { RESUME_URL } from '../../data/site';
import { Button, container } from './ui';

const ITEMS = [
  { id: 'work', label: 'Work', to: '/#work' },
  { id: 'play', label: 'Play', to: '/play' },
  { id: 'about', label: 'About', to: '/about' },
  { id: 'contact', label: 'Contact', to: '/#contact' },
] as const;

type Id = (typeof ITEMS)[number]['id'] | 'home';

/** Tracks which `[data-nav]` section is crossing the middle of the viewport. */
function useActiveSection(): Id {
  const [active, setActive] = useState<Id>('home');
  useEffect(() => {
    let io: IntersectionObserver | undefined;
    // wait a frame so the page underneath has mounted
    const raf = requestAnimationFrame(() => {
      const els = Array.from(document.querySelectorAll<HTMLElement>('[data-nav]'));
      io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.getAttribute('data-nav') as Id);
      },
        { rootMargin: '-50% 0px -50% 0px' },
      );
      els.forEach((el) => io!.observe(el));
    });
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, []);
  return active;
}

export function LandingNav() {
  const active = useActiveSection();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);

  // hides on scroll down, shows on scroll up
  useMotionValueEvent(scrollY, 'change', (y) => {
    const diff = y - last.current;
    if (Math.abs(diff) > 4) setHidden(diff > 0 && y > 140);
    last.current = y;
  });

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50"
      initial={false}
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: dur.base, ease }}
    >
      <nav aria-label="Primary" className={`${container} flex h-[88px] items-center justify-between sm:h-[104px]`}>
        <Link
          to="/#top"
          aria-label="Daniel Gbesimowo, home"
          className="relative size-[52px] shrink-0 rounded-[12px] bg-white shadow-[0_1px_19px_rgba(0,0,0,0.08)] transition-transform duration-300 ease-soft hover:-translate-y-0.5 sm:size-[60px]"
        >
          <span className="absolute left-[10px] top-[3px] text-[28px] font-semibold leading-[normal] text-[#222] sm:left-[12px] sm:top-[5.5px] sm:text-[31.97px]">
            D
          </span>
          <span className="absolute left-[22px] top-[10px] text-[28px] font-semibold leading-[normal] text-brand sm:left-[25.32px] sm:top-[13.49px] sm:text-[31.97px]">
            G
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-full border border-line bg-white p-1 shadow-[0_4px_6px_rgba(0,0,0,0.04)]">
            {ITEMS.map((item) => {
              const on = active === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  aria-current={on ? 'true' : undefined}
                  className={`relative rounded-full px-3.5 py-2.5 text-[14px] font-medium leading-[normal] sm:px-5 ${
                    on ? 'text-text' : 'text-sub hover:text-text'
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-tile"
                      transition={{ duration: dur.base, ease }}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                </Link>
              );
            })}
          </div>
          <span className="hidden sm:block">
            <Button to={RESUME_URL} variant="dark" size="nav">
              Resume
            </Button>
          </span>
        </div>
      </nav>
    </motion.header>
  );
}
