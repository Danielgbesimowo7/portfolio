import { Hero } from '../components/landing/Hero';
import { Projects } from '../components/landing/Projects';
import { LandingPages } from '../components/landing/LandingPages';
import { AppStore } from '../components/landing/AppStore';
import { MotionWork } from '../components/landing/MotionWork';
import { EdgeCases } from '../components/landing/EdgeCases';
import { Workflow } from '../components/landing/Workflow';
import { Contact, LandingFooter } from '../components/landing/Contact';
import { SectionHead, container } from '../components/landing/ui';

export function Home() {
  return (
    <>
      <main className="bg-paper text-text">
        <Hero />

        <div data-nav="work">
          <section id="work" className={`${container} pb-[57px]`}>
            <SectionHead
              label="Selected work"
              title="Three products, end to end."
              desc="Strategy, flows, interface and system, from the first sketch to the last error state. Each case study shows the decisions, the trade-offs and how success is measured."
            />
          </section>
          <Projects />
          <LandingPages />
          <AppStore />
          <MotionWork />
          <EdgeCases />
        </div>

        <Workflow />

        <Contact />
      </main>
      <LandingFooter />
    </>
  );
}
