import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createBrowserRouter, RouterProvider, useLocation, useOutlet } from 'react-router-dom';
import { LandingNav } from './components/landing/LandingNav';
import { Home } from './pages/Home';

/* Only the home page ships in the first download. Every other page is its own chunk, loaded on
   the way there and warmed up in the background once the home page is idle. */
const pages = {
  caseStudy: () => import('./pages/CaseStudy'),
  play: () => import('./pages/Play'),
  about: () => import('./pages/About'),
  landing: () => import('./pages/LandingPagesPage'),
  appStore: () => import('./pages/AppStorePage'),
};

function usePrefetchPages() {
  useEffect(() => {
    const warm = () => Object.values(pages).forEach((load) => load().catch(() => {}));
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(warm, { timeout: 4000 });
    else setTimeout(warm, 2500);
  }, []);
}
import { dur, ease } from './lib/motion';
import { scrollToTarget, useLenis } from './lib/lenis';

/** Scrolls to `#section` links (through Lenis), waiting for the target page to mount if needed. */
function HashScroll() {
  const { hash, pathname, key } = useLocation();
  const lastPath = useRef(pathname);
  useEffect(() => {
    // arriving from another page: jump straight there instead of a long smooth scroll
    const crossPage = lastPath.current !== pathname;
    lastPath.current = pathname;
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    let raf = 0;
    let tries = 0;
    const attempt = () => {
      const el = document.getElementById(id);
      if (el) {
        if (id === 'top') scrollToTarget('top', { immediate: crossPage });
        else scrollToTarget(el, { immediate: crossPage });
        return;
      }
      if (tries++ < 90) raf = requestAnimationFrame(attempt);
    };
    attempt();
    return () => cancelAnimationFrame(raf);
  }, [hash, pathname, key]);
  return null;
}

/** Keeps the outgoing page rendered while it fades out. */
function FrozenOutlet() {
  const outlet = useOutlet();
  const [frozen] = useState(outlet);
  return frozen;
}

function Layout() {
  usePrefetchPages();
  const { pathname, hash } = useLocation();
  // the page on screen; it only changes once the outgoing page has faded out
  const [shown, setShown] = useState(pathname);
  const latest = useRef({ pathname, hash });
  useLayoutEffect(() => {
    latest.current = { pathname, hash };
  }, [pathname, hash]);
  useLenis();

  const onExitComplete = () => {
    setShown(latest.current.pathname);
    if (!latest.current.hash) scrollToTarget('top', { immediate: true });
  };

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-text focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        {/* remounted per page so it re-reads that page's sections */}
        <LandingNav key={shown} />
        <div id="content" className="relative">
          {/* the rest of the page fades (dur.fast); scroll to top before the new page enters */}
          <AnimatePresence mode="wait" initial={false} onExitComplete={onExitComplete}>
            <motion.div
              key={pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: dur.fast, ease }}
            >
              <FrozenOutlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <HashScroll />
    </MotionConfig>
  );
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/work/:slug', lazy: async () => ({ Component: (await pages.caseStudy()).CaseStudy }) },
      { path: '/play', lazy: async () => ({ Component: (await pages.play()).Play }) },
      { path: '/about', lazy: async () => ({ Component: (await pages.about()).About }) },
      { path: '/landing-pages', lazy: async () => ({ Component: (await pages.landing()).LandingPagesPage }) },
      { path: '/app-store', lazy: async () => ({ Component: (await pages.appStore()).AppStorePage }) },
      { path: '*', element: <Home /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
