import { useEffect } from 'react';
import { Reveal } from '../lib/motion';
import { PageBoard } from '../components/PageBoard';
import { PageHeader } from '../components/PageHeader';
import { LiveLinks } from '../components/play/LiveLinks';
import { Rule, container } from '../components/landing/ui';
import { LandingFooter } from '../components/landing/Contact';
import { RESOLVE_LINKS, RESOLVE_SITE, VANTA_LINKS, VANTA_SITE } from '../data/sites';

const PAGES = [
  {
    site: VANTA_SITE,
    title: 'Vanta',
    sub: 'Marketing site for a multi-currency wallet. It has to explain a wallet, an exchange and Smart Split before anyone downloads anything.',
    links: VANTA_LINKS as { site: string; figma?: string },
  },
  {
    site: RESOLVE_SITE,
    title: 'Resolve',
    sub: 'An AI customer support platform. Designed in Figma, built in React and TypeScript, live on Vercel.',
    links: RESOLVE_LINKS,
  },
];

/** Landing pages, each shown whole on a board: no frames, no scrolling inside the page. */
export function LandingPagesPage() {
  useEffect(() => {
    document.title = 'Landing pages — Daniel Gbesimowo';
    return () => {
      document.title = 'Daniel Gbesimowo — Product Designer';
    };
  }, []);

  return (
    <div data-nav="play" className="bg-paper text-text">
      <main>
        <PageHeader
          eyebrow="Landing pages"
          title="Landing pages."
          desc="Each page shown whole: the desktop design folded in two, or set beside its mobile version."
        />
        {PAGES.map((pg, i) => (
          <section key={pg.title} className={`${container} pb-24`}>
            {i > 0 && <Rule />}
            <div className={`flex flex-col gap-5 md:flex-row md:items-end md:justify-between ${i > 0 ? 'pt-16' : ''}`}>
              <Reveal>
                <h2 className="text-[clamp(36px,4vw,52px)] font-semibold leading-[1.05] tracking-[-0.04em] text-text">{pg.title}</h2>
                <p className="mt-3 max-w-[640px] text-[17px] leading-[1.55] text-sub sm:text-[18px]">{pg.sub}</p>
              </Reveal>
              {pg.links && (
                <Reveal delay={0.1}>
                  <LiveLinks links={pg.links} />
                </Reveal>
              )}
            </div>
            <Reveal className="mt-8">
              <PageBoard site={pg.site} />
            </Reveal>
          </section>
        ))}
      </main>
      <LandingFooter />
    </div>
  );
}
