import { motion } from 'motion/react';
import { useEffect } from 'react';
import { fadeUp, Reveal, Stagger } from '../lib/motion';
import { PageHeader } from '../components/PageHeader';
import { Rule, container } from '../components/landing/ui';
import { LandingFooter } from '../components/landing/Contact';
import g1 from '../assets/v2/as_g1.webp';
import g2 from '../assets/v2/as_g2.webp';
import g3 from '../assets/v2/as_g3.webp';
import g4 from '../assets/v2/as_g4.webp';
import r1 from '../assets/v2/as_r1.webp';
import r2 from '../assets/v2/as_r2.webp';
import r3 from '../assets/v2/as_r3.webp';
import r4 from '../assets/v2/as_r4.webp';
import v1 from '../assets/v2/as_v1.webp';
import v2 from '../assets/v2/as_v2.webp';
import v3 from '../assets/v2/as_v3.webp';
import v4 from '../assets/v2/as_v4.webp';

const SETS = [
  { name: 'Gadar', sub: 'Four shots, one idea each.', shots: [g1, g2, g3, g4] },
  { name: 'Reva', sub: 'Headlines written to be read in two seconds.', shots: [r1, r2, r3, r4] },
  { name: 'Vanta', sub: 'Rates, fees and recipients, shown upfront.', shots: [v1, v2, v3, v4] },
];

/** App Store screenshots, a set of four per app, laid out flat. */
export function AppStorePage() {
  useEffect(() => {
    document.title = 'App Store screenshots — Daniel Gbesimowo';
    return () => {
      document.title = 'Daniel Gbesimowo — Product Designer';
    };
  }, []);

  return (
    <div data-nav="play" className="bg-paper text-text">
      <main>
        <PageHeader
          eyebrow="App Store screenshots"
          title="The first thing *people see.*"
          desc="A store listing gets a few seconds of attention. Each set makes one point per screenshot, in words you can read at a glance."
        />
        {SETS.map((set, i) => (
          <section key={set.name} className={`${container} pb-24`}>
            {i > 0 && <Rule />}
            <Reveal className={i > 0 ? 'pt-16' : ''}>
              <h2 className="text-[clamp(36px,4vw,52px)] font-semibold leading-[1.05] tracking-[-0.025em] text-text">{set.name}</h2>
              <p className="mt-3 text-[17px] leading-[1.55] text-sub sm:text-[18px]">{set.sub}</p>
            </Reveal>
            <Stagger className="mt-8 grid grid-cols-2 gap-4 rounded-[24px] bg-tile p-4 sm:gap-6 sm:p-8 lg:grid-cols-4">
              {set.shots.map((src, k) => (
                <motion.img
                  key={src}
                  variants={fadeUp}
                  src={src}
                  alt={`${set.name} App Store screenshot ${k + 1}`}
                  loading="lazy"
                  draggable={false}
                  className="w-full rounded-[18px] shadow-[0_24px_48px_-30px_rgba(0,0,0,0.35)]"
                />
              ))}
            </Stagger>
          </section>
        ))}
      </main>
      <LandingFooter />
    </div>
  );
}
