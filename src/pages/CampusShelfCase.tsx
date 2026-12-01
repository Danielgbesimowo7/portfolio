import { motion, useReducedMotion } from 'motion/react';
import { useEffect, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { CAMPUS as C } from '../data/campusShelf';
import { CASE_STUDIES } from '../data/caseStudies';
import { dur, ease, fadeUp, Reveal, rise, Stagger } from '../lib/motion';
import { Button, Caption, Rule, container } from '../components/landing/ui';
import { RevealWords } from '../components/landing/RevealWords';
import { ScrollWords } from '../components/landing/ScrollWords';
import { CaseSection, card, monoLabel, NOTE_TILT } from '../components/case/Sections';
import { LAYOUTS, ScreensPanel } from '../components/case/ScreensPanel';
import { At, BrowserFrame, MobileStack, Phone, Plate, plateTone } from '../components/case/Web';
import { LandingFooter } from '../components/landing/Contact';

/* ── CampusShelf: a client redesign, told as a senior case study ──────────
 * Same visual language as the app case studies (numbered sections, the accent as a thread),
 * but the screens are web: browser frames you can scroll on hover, with phones alongside.
 */

const URL = C.url;
const title = 'text-[clamp(26px,2.6vw,34px)] font-medium leading-[1.2] tracking-[-0.02em] text-text';

function Header() {
  const reduce = useReducedMotion();
  const enter = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : rise },
    animate: { opacity: 1, y: 0 },
    transition: { duration: dur.slow, ease, delay },
  });
  return (
    <header className={`${container} pb-16 pt-[128px] sm:pt-[144px]`}>
      <motion.div {...enter(0)}>
        <Link to="/#work" className="group/back inline-flex items-center gap-2 text-[14px] font-medium leading-[normal] text-sub hover:text-text">
          <span className="transition-transform duration-300 ease-soft group-hover/back:-translate-x-[3px]">←</span>
          All work
        </Link>
      </motion.div>

      <motion.p {...enter(0.05)} className="mt-12 flex flex-wrap items-center gap-2.5 font-gmono text-[12px] leading-[normal] tracking-[0.04em] sm:mt-[50px]">
        <span className="font-medium text-text">CASE STUDY {C.num}</span>
        <span className="size-1.5 rounded-full bg-(--accent)" />
        <span className="text-hint">{C.category}</span>
      </motion.p>

      <h1 className="-mb-[0.12em] -ml-1 mt-3 overflow-hidden pb-[0.12em] text-[clamp(56px,7vw,88px)] font-semibold leading-[1.2] tracking-[-0.025em] text-text">
        <motion.span
          className="block"
          initial={{ y: reduce ? 0 : '100%', opacity: reduce ? 0 : 1 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: dur.slow, ease, delay: 0.1 }}
        >
          {C.name}
        </motion.span>
      </h1>

      <RevealWords onMount delay={0.25} text={C.desc} className="mt-3 max-w-[920px] text-[clamp(20px,2.1vw,28px)] leading-[1.55] text-sub" />

      <motion.div {...enter(0.35)} className="mt-[54px]">
        <Rule />
        <dl className="grid grid-cols-2 gap-x-8 gap-y-6 pt-6 md:grid-cols-4">
          {C.meta.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-2.5">
              <dt className={monoLabel}>{k}</dt>
              <dd className="text-[16px] font-medium leading-[1.35] text-text">{v}</dd>
            </div>
          ))}
        </dl>
      </motion.div>

      <motion.div {...enter(0.45)} className="mt-[58px]">
        <Plate
          w={1248}
          h={700}
          label="CampusShelf home page on desktop and mobile"
          mobile={<MobileStack url={URL} desktops={[{ s: 'cs_d_home' }]} phones={[{ s: 'cs_m_home' }, { s: 'cs_m_pdp' }, { s: 'cs_m_rule7' }]} />}
        >
          <At x={64} y={60}>
            <BrowserFrame s="cs_d_home" url={URL} alt="CampusShelf home page, desktop" className="w-[880px]" />
          </At>
          <At x={912} y={140}>
            <Phone s="cs_m_home" alt="CampusShelf home page, mobile" width={256} float={0} />
          </At>
        </Plate>
      </motion.div>

      {/* the size of the job, at a glance */}
      <Stagger className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 md:grid-cols-4">
        {C.scale.map(([n, label]) => (
          <motion.div key={label} variants={fadeUp}>
            <p className="text-[clamp(44px,5vw,64px)] font-semibold leading-none tracking-[-0.025em] text-text">{n}</p>
            <p className="mt-3 max-w-[220px] text-[15px] leading-[1.45] text-sub">{label}</p>
          </motion.div>
        ))}
      </Stagger>
    </header>
  );
}

function InShort() {
  return (
    <CaseSection num="01" label="In short">
      <Stagger className="grid gap-6 md:grid-cols-2">
        {C.short.map(([k, v], i) => (
          <motion.div key={k} variants={fadeUp} className={`${card} min-h-[184px] p-[25px]`}>
            <p className={`${monoLabel} ${i === 3 ? 'font-medium text-(--accent)' : ''}`}>{k}</p>
            <p className="mt-3 text-[17px] leading-[1.5] text-text">{v}</p>
          </motion.div>
        ))}
      </Stagger>
    </CaseSection>
  );
}

function Audit() {
  return (
    <CaseSection
      num="02"
      label="The audit"
      title="Every leak came down to one unanswered question: what happens next?"
      desc="I audited the live product screen by screen before designing anything. Four problems kept coming back, and each decision below answers one of them."
      full={
        <Stagger className="grid gap-x-6 gap-y-10 pt-3 sm:grid-cols-2 lg:grid-cols-4">
          {C.problems.map((p, i) => {
            const tilt = NOTE_TILT[i % NOTE_TILT.length];
            return (
              <motion.div
                key={p.title}
                className="relative h-full"
                variants={{
                  hidden: { opacity: 0, y: rise, rotate: tilt },
                  show: { opacity: 1, y: 0, rotate: tilt, transition: { duration: dur.slow, ease } },
                }}
                whileHover={{ rotate: 0, y: -6, transition: { duration: dur.base, ease } }}
              >
                <span
                  aria-hidden
                  className="absolute -top-3 left-1/2 z-10 h-6 w-[72px] -translate-x-1/2 bg-white/70 shadow-[0_1px_2px_rgba(0,0,0,0.08)] backdrop-blur-[1px]"
                  style={{ rotate: `${-tilt * 2}deg` }}
                />
                <a
                  href={i < 3 ? `#decision-${i + 1}` : '#details'}
                  className="group/p relative flex h-full min-h-[220px] flex-col overflow-hidden rounded-[4px] p-[23px] pt-[27px] shadow-[0_1px_1px_rgba(0,0,0,0.04),0_10px_24px_-8px_rgba(0,0,0,0.16)] transition-shadow duration-500 ease-soft hover:shadow-[0_1px_1px_rgba(0,0,0,0.04),0_22px_36px_-10px_rgba(0,0,0,0.22)]"
                  style={{ background: 'color-mix(in srgb, var(--accent) 9%, #fffdf6)' }}
                >
                  <span className="font-gmono text-[12px] font-medium leading-[normal] text-(--accent)">P{i + 1}</span>
                  <span className="mt-3.5 text-[19px] font-semibold leading-[1.25] text-text">{p.title}</span>
                  <span className="mt-3 text-[15px] leading-[1.5] text-[#55534e]">{p.body}</span>
                  <span className="mt-auto pt-6 font-gmono text-[10px] font-medium leading-[normal] tracking-[0.04em] text-[#8a877f] transition-colors duration-300 group-hover/p:text-(--accent)">
                    <span className="inline-block transition-transform duration-300 ease-soft group-hover/p:translate-x-[3px]">{p.link}</span>
                  </span>
                </a>
              </motion.div>
            );
          })}
        </Stagger>
      }
    />
  );
}

function Decisions() {
  return (
    <>
      <CaseSection
        num="03"
        label="Before and after"
        title="Three calls that changed the product."
        desc="The live build on the left, my redesign on the right. Each call fixes a leak at its source instead of decorating it. On a mouse, hover a page to scroll it."
      />
      {C.decisions.map((d, i) => (
        <section key={d.title} id={`decision-${i + 1}`} className={`${container} scroll-mt-24 pb-[96px]`}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,560px)_minmax(0,560px)] lg:justify-between lg:gap-12">
            <div>
              <Reveal as="p" className="flex flex-wrap gap-2.5 font-gmono text-[12px] leading-[normal] tracking-[0.04em]">
                <span className="font-medium text-text">DECISION {String(i + 1).padStart(2, '0')}</span>
                <span className="text-hint">·</span>
                <span className="font-medium text-(--accent)">{d.solves}</span>
              </Reveal>
              <ScrollWords as="h3" segments={[d.title]} className={`mt-6 ${title}`} />
            </div>
            <RevealWords text={d.body} delay={0.05} className="text-[17px] leading-[1.6] text-sub lg:pt-10" />
          </div>

          <Reveal className="mt-10" delay={0.05}>
            <div style={plateTone} className="grid gap-5 rounded-[24px] p-4 sm:p-6 md:grid-cols-2">
            {[
              ['BEFORE', d.before, false],
              ['AFTER', d.after, true],
            ].map(([tag, shot, after]) => {
              const sh = shot as { s: string; caption: string };
              return (
                <figure key={tag as string} className="min-w-0">
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 font-gmono text-[10px] font-medium leading-[normal] tracking-[0.06em] ${
                      after ? 'bg-(--accent) text-white' : 'border border-line bg-white text-sub'
                    }`}
                  >
                    {tag as string}
                  </span>
                  <BrowserFrame s={sh.s} url={after ? `${URL} · redesign` : `${URL} · live`} ratio={2} alt={sh.caption} hint className="mt-3" />
                  <figcaption className="mt-3 text-[13px] font-medium leading-[1.4] text-sub">{sh.caption}</figcaption>
                </figure>
              );
            })}
            </div>
          </Reveal>

          <Reveal className={`${card} mt-4 grid md:grid-cols-2`}>
            <div className="border-b border-line px-[21px] py-[17px] md:border-b-0 md:border-r">
              <p className="font-gmono text-[10px] font-medium leading-[normal] tracking-[0.04em] text-(--accent)">WHY</p>
              <p className="mt-2 text-[15px] leading-[1.55] text-text">{d.why}</p>
            </div>
            <div className="px-[21px] py-[17px]">
              <p className="font-gmono text-[10px] font-medium leading-[normal] tracking-[0.04em] text-hint">TRADE-OFF</p>
              <p className="mt-2 text-[15px] leading-[1.55] text-text">{d.tradeOff}</p>
            </div>
          </Reveal>
        </section>
      ))}
    </>
  );
}

function MoneyAndTrust() {
  const caps = ['Buyer · confirm or report a problem', 'Buyer · the wallet', 'Admin · deciding a dispute'];
  return (
    <CaseSection
      num="04"
      label="Money and trust"
      title="One order, three points of view."
      desc="I wrote the money rules before I drew a screen, then designed every side of them, so the buyer, the seller and the admin always read the same story."
      full={
        <>
          <Plate
            w={1248}
            h={640}
            label="One order seen by the buyer and the admin"
            mobile={
              <MobileStack
                url={`admin.${URL}`}
                desktops={[{ s: 'cs_d_dispute', caption: caps[2] }]}
                phones={[
                  { s: 'cs_m_rule7', caption: caps[0] },
                  { s: 'cs_m_wallet', caption: caps[1] },
                ]}
              />
            }
          >
            {[
              ['cs_m_rule7', 56],
              ['cs_m_wallet', 316],
            ].map(([s, x], i) => (
              <At key={s} x={x as number} y={56}>
                <Phone s={s as string} alt={caps[i]} width={230} float={i} />
                <Caption num={`0${i + 1}`} className="mt-[60px]">
                  {caps[i]}
                </Caption>
              </At>
            ))}
            <At x={586} y={56}>
              <BrowserFrame s="cs_d_dispute" url={`admin.${URL}`} alt={caps[2]} ratio={1440 / 1000} className="w-[606px]" />
              <Caption num="03" className="mt-[81px]">
                {caps[2]}
              </Caption>
            </At>
          </Plate>
          <Stagger className="mt-4 flex flex-wrap gap-2.5" delay={0.1}>
            {C.rules.map((r) => (
              <motion.span key={r} variants={fadeUp} className="rounded-full border border-line bg-white px-[15px] py-[9px] text-[14px] font-medium leading-[normal] text-sub">
                {r}
              </motion.span>
            ))}
          </Stagger>
        </>
      }
    />
  );
}

function Details() {
  return (
    <>
      <CaseSection id="details" num="05" label="The details" title="Small flows doing heavy lifting." desc="The parts nobody puts on a landing page, and the ones people feel every day." />
      {C.highlights.map((h, i) => {
        const flip = i % 2 === 1;
        return (
          <section key={h.title} className={`${container} pb-[88px]`}>
            <div className={`grid items-center gap-8 lg:gap-14 ${flip ? 'lg:grid-cols-[minmax(0,1fr)_380px]' : 'lg:grid-cols-[380px_minmax(0,1fr)]'}`}>
              <div className={flip ? 'lg:order-2' : ''}>
                <Reveal as="p" className="font-gmono text-[12px] font-medium leading-[normal] tracking-[0.04em] text-(--accent)">
                  H{i + 1}
                </Reveal>
                <ScrollWords as="h3" segments={[h.title]} className={`mt-4 ${title}`} />
                <RevealWords text={h.body} delay={0.05} className="mt-4 text-[16px] leading-[1.6] text-sub sm:text-[17px]" />
                <Reveal delay={0.1} className="mt-5">
                  <p className="rounded-[12px] bg-[color-mix(in_srgb,var(--accent)_7%,white)] px-4 py-3 text-[14px] font-medium leading-[1.5] text-(--accent)">{h.note}</p>
                </Reveal>
              </div>
              <Reveal className={flip ? 'lg:order-1' : ''} delay={0.05}>
                <Plate w={800} h={560} label={h.title} mobile={<MobileStack url={URL} desktops={[{ s: h.desktop }]} phones={[{ s: h.phone }]} />}>
                  <At x={40} y={52}>
                    <BrowserFrame s={h.desktop} url={URL} alt={`${h.title}, desktop`} className="w-[600px]" />
                  </At>
                  <At x={570} y={118}>
                    <Phone s={h.phone} alt={`${h.title}, mobile`} width={196} float={i} />
                  </At>
                </Plate>
              </Reveal>
            </div>
          </section>
        );
      })}
    </>
  );
}

function OnThePhone() {
  return (
    <>
      <CaseSection
        num="06"
        label="Mobile web"
        title="Phone first, not phone later."
        desc="Most buyers shop on their phones, so every flow was designed at 430 wide alongside desktop, with the same components and the same rules."
        full={<ScreensPanel shots={[...C.phone]} layout={LAYOUTS.flow5} label="CampusShelf on mobile" />}
      />
      <CaseSection
        num="07"
        label="Rider app"
        title="A delivery app with no app store."
        desc="Riders are students and locals on the move. Their side is a mobile web app built to feel native: one job on screen at a time, a code to show at the counter, earnings one tap away."
        full={<ScreensPanel shots={[...C.rider]} layout={LAYOUTS.edge3} label="The CampusShelf rider app" />}
      />
    </>
  );
}

function System() {
  return (
    <CaseSection
      num="08"
      label="Design system"
      title="The system came first, so one developer could build 240 screens."
      desc="I tested a newer rebrand on real product screens, watched it fall apart, and went back to the original maroon. Then I set the foundations before a single screen: tokens, type, icons and components."
      full={<BrowserFrame s="cs_d_ds" url="figma · foundations" ratio={1440 / 760} alt="CampusShelf design system foundations page" hint />}
      fullGap="mt-8"
    >
      <Stagger className="mt-[48px] grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
        {C.swatches.map((s) => (
          <motion.div key={s.name} variants={fadeUp} className={`${card} group/sw overflow-hidden transition-transform duration-500 ease-soft hover:-translate-y-1`}>
            <div className="h-20 overflow-hidden">
              <div
                className={`h-full origin-bottom transition-transform duration-700 ease-soft group-hover/sw:scale-y-[1.08] ${'outlined' in s && s.outlined ? 'border-b border-line' : ''}`}
                style={{ backgroundColor: s.hex }}
              />
            </div>
            <div className="flex flex-col gap-1 px-3.5 pb-4 pt-3 leading-[normal]">
              <span className="text-[14px] font-semibold text-text">{s.name}</span>
              <span className="font-gmono text-[10px] text-hint">{s.hex}</span>
              <span className="mt-1 text-[13px] text-sub">{s.use}</span>
            </div>
          </motion.div>
        ))}
      </Stagger>
      <Stagger className="mt-3 flex flex-wrap gap-2.5" delay={0.2}>
        {C.facts.map((f) => (
          <motion.span key={f} variants={fadeUp} className="rounded-full border border-line bg-white px-[15px] py-[9px] text-[14px] font-medium leading-[normal] text-sub">
            {f}
          </motion.span>
        ))}
      </Stagger>
    </CaseSection>
  );
}

function Contest() {
  return (
    <CaseSection
      num="09"
      label="A louder branch"
      title="Same brand, louder voice."
      desc="A creator contest to grow the student community: a sunburst banner, bubble lettering, a live podium leaderboard, a ticket-style referral code, a two-step join, and story and square flyers with a working QR code."
      full={
        <Plate
          w={1248}
          h={680}
          label="The creator contest campaign"
          mobile={<MobileStack url={URL} desktops={[{ s: 'cs_d_con' }]} phones={[{ s: 'cs_m_con' }, { s: 'cs_m_conlb' }]} />}
        >
          <At x={56} y={56}>
            <BrowserFrame s="cs_d_con" url={URL} alt="Creator contest landing page, desktop" className="w-[860px]" />
          </At>
          <At x={944} y={112}>
            <Phone s="cs_m_conlb" alt="Creator contest leaderboard, mobile" width={244} float={1} />
          </At>
        </Plate>
      }
    />
  );
}

function Handoff() {
  return (
    <CaseSection
      num="10"
      label="Handoff"
      title="Designed for the person who builds it."
      desc="The founder is also the developer, and he’d found design files hard to navigate. So the handoff has one entry point, a spec beside every screen, and nothing to hunt for."
      full={
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <Reveal>
            <BrowserFrame s="cs_d_index" url="figma · start here" ratio={1440 / 1000} alt="The Start here page of the handoff file" hint />
          </Reveal>
          <Reveal className={`${card} self-start`} delay={0.08}>
            {C.handoff.map(([k, v]) => (
              <div key={k} className="border-t border-line px-[21px] py-[17px] first:border-t-0">
                <p className="text-[15px] font-semibold leading-[1.35] text-text">{k}</p>
                <p className="mt-1 text-[14px] leading-[1.5] text-sub">{v}</p>
              </div>
            ))}
          </Reveal>
        </div>
      }
    />
  );
}

function LookingBack() {
  return (
    <CaseSection num="11" label="Looking back">
      <ScrollWords
        offset={['start 0.85', 'end 0.55']}
        segments={[C.lookingBack]}
        className="text-[clamp(20px,2.1vw,26px)] font-medium leading-[1.45] tracking-[-0.01em] text-text"
      />
      <Reveal className={`${card} mt-8 px-[21px] py-[17px]`}>
        <p className="font-gmono text-[10px] font-medium leading-[normal] tracking-[0.04em] text-(--accent)">WHAT I’LL MEASURE</p>
        <p className="mt-2 text-[15px] leading-[1.55] text-text">{C.measure}</p>
      </Reveal>
    </CaseSection>
  );
}

function Next() {
  const next = CASE_STUDIES.gadar;
  return (
    <section className={`${container} pb-24`}>
      <Reveal>
        <div className={`${card} flex flex-col gap-8 rounded-[24px] p-7 sm:p-[49px] md:flex-row md:items-center md:justify-between`}>
          <div>
            <p className="flex items-center gap-2.5 font-gmono text-[11px] leading-[normal] tracking-[0.04em] text-hint">
              NEXT CASE STUDY
              <span className="size-1.5 rounded-full" style={{ backgroundColor: next.accent }} />
            </p>
            <p className="mt-3 text-[44px] font-semibold leading-[1.2] tracking-[-0.03em] text-text">{next.name}</p>
            <p className="mt-3 max-w-[560px] text-[17px] leading-[1.5] text-sub">{next.desc}</p>
          </div>
          <Button to={`/work/${next.slug}`} variant="dark" arrow="→">
            Read case study
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

export function CampusShelfCase() {
  useEffect(() => {
    document.title = `${C.name} — Daniel Gbesimowo`;
    return () => {
      document.title = 'Daniel Gbesimowo — Product Designer';
    };
  }, []);
  return (
    <div data-nav="work" style={{ '--accent': C.accent } as CSSProperties} className="bg-paper text-text">
      <main>
        <Header />
        <InShort />
        <Audit />
        <Decisions />
        <MoneyAndTrust />
        <Details />
        <OnThePhone />
        <System />
        <Contest />
        <Handoff />
        <LookingBack />
        <Next />
      </main>
      <LandingFooter />
    </div>
  );
}
