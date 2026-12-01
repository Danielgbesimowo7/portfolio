import { Hero } from '../components/landing/Hero';
import { Projects } from '../components/landing/Projects';
import { MotionWork } from '../components/landing/MotionWork';
import { Workflow } from '../components/landing/Workflow';
import { Contact, LandingFooter } from '../components/landing/Contact';
import { Button, SectionHead, container } from '../components/landing/ui';
import { Reveal } from '../lib/motion';

export function Home() {
  return (
    <>
      <main className="bg-paper text-text">
        <Hero />

        <div data-nav="work">
          <section id="work" className={`${container} pb-[57px]`}>
            <SectionHead
              label="Selected work"
              title="Three products, *end to end.*"
              desc="Strategy, flows, interface and system, from the first sketch to the last error state. Each case study shows the decisions, the trade-offs and how success is measured."
            />
          </section>
          <Projects />

          {/* everything else has its own page, so the home page stays about the case studies */}
          <section className={`${container} pb-[104px]`}>
            <Reveal className="flex flex-col gap-5 rounded-[24px] bg-tile p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="leading-[normal]">
                <p className="text-[20px] font-medium tracking-[-0.02em] text-text sm:text-[22px]">More work</p>
                <p className="mt-2 text-[15px] text-sub">Landing pages, App Store screenshots and smaller pieces.</p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button to="/landing-pages" size="sm" arrow="→">
                  Landing pages
                </Button>
                <Button to="/app-store" size="sm" arrow="→">
                  App Store screenshots
                </Button>
                <Button to="/play" size="sm" variant="dark" arrow="→">
                  Play
                </Button>
              </div>
            </Reveal>
          </section>

          <MotionWork />
        </div>

        <Workflow />

        <Contact />
      </main>
      <LandingFooter />
    </>
  );
}
