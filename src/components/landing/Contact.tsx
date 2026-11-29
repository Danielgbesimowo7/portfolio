import { Reveal } from '../../lib/motion';
import { EMAIL, LINKS, RESUME_URL } from '../../data/site';
import { Button, UnderlineLink, container } from './ui';
import { ScrollWords } from './ScrollWords';
import { RevealWords } from './RevealWords';

const ROWS = [
  { label: 'EMAIL', value: EMAIL, href: `mailto:${EMAIL}` },
  { label: LINKS.linkedin.label.toUpperCase(), value: LINKS.linkedin.value, href: LINKS.linkedin.href },
  { label: LINKS.x.label.toUpperCase(), value: LINKS.x.value, href: LINKS.x.href },
  { label: LINKS.whatsapp.label.toUpperCase(), value: LINKS.whatsapp.value, href: LINKS.whatsapp.href },
];

export function Contact({ trackNav = true }: { trackNav?: boolean }) {
  return (
    <section id="contact" data-nav={trackNav ? 'contact' : undefined} className={`${container} scroll-mt-28 pb-24`}>
      <Reveal className="grid gap-12 rounded-[32px] border border-line bg-white p-7 sm:p-[55px] lg:min-h-[428px] lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-10">
        <div>
          <ScrollWords
            as="h2"
            segments={['Something worth building?']}
            className="text-[clamp(36px,4.6vw,56px)] font-medium leading-[1.1] tracking-[-0.035em] text-text"
          />
          <RevealWords
            delay={0.15}
            className="mt-6 max-w-[560px] text-[17px] leading-[1.6] text-sub sm:text-[18px]"
            text="I design digital products that make complex things feel clear, and worth coming back to. If you are building something meaningful and need a designer who cares about the thinking and the details, let’s talk."
          />
          <div className="mt-10 flex flex-wrap gap-3 lg:mt-[37px]">
            <Button to={`mailto:${EMAIL}`} variant="dark">
              Get in touch
            </Button>
            <Button to={RESUME_URL} arrow="↓">
              Download resume
            </Button>
          </div>
        </div>

        <ul className="flex flex-col">
          {ROWS.map((r) => (
            <li key={r.label}>
              <a
                href={r.href}
                {...(r.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="group/row flex items-center justify-between gap-4 border-b border-line py-5 leading-[normal]"
              >
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-gmono text-[10px] tracking-[0.04em] text-hint">{r.label}</span>
                  <span className="relative w-fit max-w-full truncate text-[16px] font-medium text-text">
                    {r.value}
                    <span
                      aria-hidden
                      className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-500 ease-soft group-hover/row:scale-x-100"
                    />
                  </span>
                </span>
                <span
                  aria-hidden
                  className="text-[16px] font-medium text-sub transition-transform duration-300 ease-soft group-hover/row:-translate-y-[3px] group-hover/row:translate-x-[3px]"
                >
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className={container}>
      <div className="flex flex-col gap-5 border-t border-line pb-12 pt-12 leading-[normal] md:flex-row md:items-center md:justify-between">
        <p className="text-[14px] text-hint">© 2026 Daniel Gbesimowo</p>
        <p className="font-gmono text-[11px] tracking-[0.04em] text-hint">DESIGNED IN FIGMA · SET IN GEIST</p>
        <div className="flex gap-6 text-[14px] font-medium text-sub">
          <UnderlineLink href={`mailto:${EMAIL}`} className="hover:text-text">
            Email
          </UnderlineLink>
          <UnderlineLink href={LINKS.linkedin.href} className="hover:text-text">
            LinkedIn
          </UnderlineLink>
          <UnderlineLink href={LINKS.x.href} className="hover:text-text">
            X
          </UnderlineLink>
          <UnderlineLink href={LINKS.whatsapp.href} className="hover:text-text">
            WhatsApp
          </UnderlineLink>
        </div>
      </div>
    </footer>
  );
}
