import { Reveal } from '../../lib/motion';
import { Eyebrow, Rule, container } from './ui';
import { ScrollWords } from './ScrollWords';
import { RevealWords } from './RevealWords';

export function Intro() {
  return (
    <section id="how-i-got-here" className={container}>
      <Rule />
      <div className="grid gap-6 pb-24 pt-[80px] lg:grid-cols-[408px_minmax(0,840px)] lg:gap-0 lg:pb-[109px]">
        <Reveal className="lg:pt-2">
          <Eyebrow label="How I got here" />
        </Reveal>
        <div>
          <ScrollWords
            offset={['start 0.85', 'end 0.55']}
            className="text-[clamp(22px,2.4vw,30px)] font-medium leading-[1.38] tracking-[-0.02em] text-text"
            segments={[
              'I’m a maths student who fell for design. Years of olympiad problems taught me that an answer only counts if you can show your working, and',
              { text: 'I hold every screen to the same standard.', className: 'text-sub' },
              'I’ve competed in maths olympiads and in design contests like Decagon, where I came 2nd at 5.0 and 3rd at 4.0.',
            ]}
          />
          <RevealWords
            className="mt-[26px] max-w-[720px] text-[17px] leading-[1.6] text-sub sm:text-[19px]"
            text="I own products end to end: the strategy, the flows, the interface, the design system, and every edge state in between. Away from Figma I’m working out, walking somewhere green, reading philosophy, or deep in a playlist."
          />
        </div>
      </div>
    </section>
  );
}
