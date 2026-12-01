import { motion, useReducedMotion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { dur, ease, fadeUp, Reveal, rise, Stagger } from '../../lib/motion';
import { CASE_STUDIES, type CaseStudy, type Decision } from '../../data/caseStudies';
import { CAMPUS } from '../../data/campusShelf';
import { Button, Rule, container } from '../landing/ui';
import { ScrollWords } from '../landing/ScrollWords';
import { RevealWords } from '../landing/RevealWords';
import { LAYOUTS, ScreensPanel } from './ScreensPanel';
import { PrototypeButton } from './PrototypeModal';

/** The project colour, exposed to Tailwind as `text-(--accent)` / `bg-(--accent)`. */
export const accentVars = (c: CaseStudy) => ({ '--accent': c.accent }) as CSSProperties;

export const card = 'rounded-2xl border border-line bg-white';
export const monoLabel = 'font-gmono text-[11px] leading-[normal] tracking-[0.04em] text-hint';

/* ── Header ───────────────────────────────────────────────────────────── */

export function CaseHeader({ c }: { c: CaseStudy }) {
  const reduce = useReducedMotion();
  const enter = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : rise },
    animate: { opacity: 1, y: 0 },
    transition: { duration: dur.slow, ease, delay },
  });
  const meta = [
    ['ROLE', c.meta.role],
    ['TYPE', c.meta.type],
    ['PLATFORM', c.meta.platform],
    ['SCOPE', c.meta.scope],
  ];
  return (
    <header className={`${container} pb-24 pt-[128px] sm:pt-[144px]`}>
      <motion.div {...enter(0)}>
        <Link to="/#work" className="group/back inline-flex items-center gap-2 text-[14px] font-medium leading-[normal] text-sub hover:text-text">
          <span className="transition-transform duration-300 ease-soft group-hover/back:-translate-x-[3px]">←</span>
          All work
        </Link>
      </motion.div>

      <motion.p {...enter(0.05)} className="mt-12 flex flex-wrap items-center gap-2.5 font-gmono text-[12px] leading-[normal] tracking-[0.04em] sm:mt-[50px]">
        <span className="font-medium text-text">CASE STUDY {c.num}</span>
        <span className="size-1.5 rounded-full bg-(--accent)" />
        <span className="text-hint">{c.category}</span>
      </motion.p>

      {/* the name slides up out of a mask */}
      <h1 className="-mb-[0.12em] -ml-1 mt-3 overflow-hidden pb-[0.12em] text-[clamp(56px,7vw,88px)] font-semibold leading-[1.2] tracking-[-0.025em] text-text">
        <motion.span
          className="block"
          initial={{ y: reduce ? 0 : '100%', opacity: reduce ? 0 : 1 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: dur.slow, ease, delay: 0.1 }}
        >
          {c.name}
        </motion.span>
      </h1>

      <RevealWords
        onMount
        delay={0.25}
        text={c.desc}
        className="mt-3 max-w-[880px] text-[clamp(20px,2.1vw,28px)] leading-[1.55] text-sub"
      />

      <motion.div {...enter(0.35)} className="mt-[54px]">
        <Rule />
        <dl className="grid grid-cols-2 gap-x-8 gap-y-6 pt-6 md:grid-cols-4">
          {meta.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-2.5">
              <dt className={monoLabel}>{k}</dt>
              <dd className="text-[16px] font-medium leading-[normal] text-text">{v}</dd>
            </div>
          ))}
        </dl>
      </motion.div>

      <motion.div {...enter(0.42)} className="mt-[42px] flex flex-wrap items-center gap-4">
        <PrototypeButton slug={c.slug} />
        <p className="text-[14px] leading-[1.45] text-sub">Five user journeys you can click through.</p>
      </motion.div>

      <motion.div {...enter(0.45)} className="mt-8">
        <ScreensPanel shots={c.hero} layout={LAYOUTS.hero} float label={`${c.name} key screens`} />
      </motion.div>
    </header>
  );
}

/* ── Section shell ────────────────────────────────────────────────────── */

/**
 * Rule, numbered eyebrow in the left 408px column, title + description on the right, then
 * optional right-column content and full-width content.
 */
export function CaseSection({
  id,
  num,
  label,
  title,
  desc,
  children,
  full,
  fullGap = 'mt-[62px]',
}: {
  id?: string;
  num: string;
  label: string;
  title?: string;
  desc?: string;
  children?: ReactNode;
  full?: ReactNode;
  fullGap?: string;
}) {
  return (
    <section id={id} className={`${container} scroll-mt-24 pb-[104px]`}>
      <Rule />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 pt-[80px] lg:grid-cols-[408px_minmax(0,1fr)] lg:gap-0">
        <Reveal className="lg:pt-2">
          <p className="flex gap-2.5 font-gmono text-[12px] uppercase leading-[normal] tracking-[0.04em] lg:sticky lg:top-28">
            <span className="font-medium text-(--accent)">{num}</span>
            <span className="text-hint">{label}</span>
          </p>
        </Reveal>
        <div className="min-w-0">
          {title && (
            <ScrollWords
              as="h2"
              segments={[title]}
              className="text-[clamp(30px,3.4vw,40px)] font-medium leading-[1.2] tracking-[-0.03em] text-text"
            />
          )}
          {desc && <RevealWords text={desc} delay={0.05} className="mt-[15px] max-w-[760px] text-[17px] leading-[1.6] text-sub sm:text-[18px]" />}
          {children}
        </div>
      </div>
      {full && <div className={fullGap}>{full}</div>}
    </section>
  );
}

/* ── In short ─────────────────────────────────────────────────────────── */

export function InShort({ c }: { c: CaseStudy }) {
  const cards = [
    ['THE IDEA', c.short.idea, false],
    ['THE PROBLEM', c.short.problem, false],
    ['MY ROLE', c.short.did, false],
    ['VALIDATION', c.short.stands, true],
  ] as const;
  return (
    <CaseSection num="01" label="In short">
      <Stagger className="grid gap-6 md:grid-cols-2">
        {cards.map(([k, v, accent]) => (
          <motion.div key={k} variants={fadeUp} className={`${card} min-h-[184px] p-[25px]`}>
            <p className={`${monoLabel} ${accent ? 'font-medium text-(--accent)' : ''}`}>{k}</p>
            <p className="mt-3 text-[17px] leading-[1.5] text-text">{v}</p>
          </motion.div>
        ))}
      </Stagger>
    </CaseSection>
  );
}

/* ── Problems ─────────────────────────────────────────────────────────── */

/** Each note sits slightly askew, like it was stuck on by hand. */
export const NOTE_TILT = [-1.6, 1.2, -0.8, 1.8];

export function Problems({ c }: { c: CaseStudy }) {
  return (
    <CaseSection
      num="02"
      label="The problems"
      title="Four problems this design had to solve."
      desc="Each decision further down names the problem it answers."
      full={
        <Stagger className="grid gap-x-6 gap-y-10 pt-3 sm:grid-cols-2 lg:grid-cols-4">
          {c.problems.map((p, i) => {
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
                {/* tape */}
                <span
                  aria-hidden
                  className="absolute -top-3 left-1/2 z-10 h-6 w-[72px] -translate-x-1/2 bg-white/70 shadow-[0_1px_2px_rgba(0,0,0,0.08)] backdrop-blur-[1px]"
                  style={{ rotate: `${-tilt * 2}deg` }}
                />
                <Link
                  to={`/work/${c.slug}#decision-${p.target}`}
                  className="group/p relative flex h-full min-h-[203px] flex-col overflow-hidden rounded-[4px] p-[23px] pt-[27px] shadow-[0_1px_1px_rgba(0,0,0,0.04),0_10px_24px_-8px_rgba(0,0,0,0.16)] transition-shadow duration-500 ease-soft hover:shadow-[0_1px_1px_rgba(0,0,0,0.04),0_22px_36px_-10px_rgba(0,0,0,0.22)]"
                  style={{ background: 'color-mix(in srgb, var(--accent) 11%, #fffdf6)' }}
                >
                  <span className="font-gmono text-[12px] font-medium leading-[normal] text-(--accent)">P{i + 1}</span>
                  <span className="mt-3.5 text-[19px] font-semibold leading-[1.25] text-text">{p.title}</span>
                  <span className="mt-3 text-[15px] leading-[1.5] text-[#55534e]">{p.body}</span>
                  <span className="mt-auto pt-6 font-gmono text-[10px] font-medium leading-[normal] tracking-[0.04em] text-[#8a877f] transition-colors duration-300 group-hover/p:text-(--accent)">
                    <span className="inline-block transition-transform duration-300 ease-soft group-hover/p:translate-x-[3px]">{p.link}</span>
                  </span>
                  {/* folded corner */}
                  <span
                    aria-hidden
                    className="absolute bottom-0 right-0 size-7 shadow-[-2px_-2px_4px_rgba(0,0,0,0.06)]"
                    style={{
                      background:
                        'linear-gradient(135deg, color-mix(in srgb, var(--accent) 22%, #f3efe4) 50%, var(--color-paper) 50%)',
                      borderTopLeftRadius: 3,
                    }}
                  />
                </Link>
              </motion.div>
            );
          })}
        </Stagger>
      }
    />
  );
}

/* ── Assumptions ──────────────────────────────────────────────────────── */

export function Assumptions({ c }: { c: CaseStudy }) {
  return (
    <CaseSection
      num="03"
      label="Hypotheses"
      title="What has to be true."
      desc="The hypotheses the design rests on, and the test that would confirm or break each one."
    >
      <Reveal className={`${card} mt-[54px] overflow-hidden`}>
        <div className="hidden grid-cols-[52px_minmax(0,354px)_minmax(0,1fr)] bg-tile px-6 py-3.5 md:grid">
          {['#', 'HYPOTHESIS', 'VALIDATION METHOD'].map((h) => (
            <span key={h} className="font-gmono text-[10px] leading-[normal] tracking-[0.04em] text-hint">
              {h}
            </span>
          ))}
        </div>
        <Stagger>
          {c.assumptions.map((a, i) => (
            <motion.div
              key={a.assumed}
              variants={fadeUp}
              className="grid gap-2 border-t border-line px-6 py-5 first:border-t-0 md:grid-cols-[52px_minmax(0,354px)_minmax(0,1fr)] md:gap-0 md:first:border-t md:py-[21px]"
            >
              <span className="font-gmono text-[12px] font-medium leading-[normal] text-(--accent)">A{i + 1}</span>
              <span className="text-[16px] font-medium leading-[1.4] text-text md:pr-6">{a.assumed}</span>
              <span className="text-[15px] leading-[1.5] text-sub">{a.test}</span>
            </motion.div>
          ))}
        </Stagger>
      </Reveal>
    </CaseSection>
  );
}

/* ── Core flow ────────────────────────────────────────────────────────── */

export function Flow({ c }: { c: CaseStudy }) {
  return (
    <CaseSection
      num="04"
      label="The core flow"
      title={c.flow.title}
      desc={c.flow.desc}
      full={
        <ScreensPanel
          shots={c.flow.screens}
          layout={c.flow.screens.length === 5 ? LAYOUTS.flow5 : LAYOUTS.flow6}
          label={`${c.name} core flow`}
        />
      }
    />
  );
}

/* ── Decisions ────────────────────────────────────────────────────────── */

export function DecisionsIntro() {
  return (
    <section className={container}>
      <Rule />
      <div className="grid gap-6 pb-[28px] pt-[80px] lg:grid-cols-[408px_minmax(0,1fr)] lg:gap-0">
        <Reveal className="lg:pt-2">
          <p className="flex gap-2.5 font-gmono text-[12px] uppercase leading-[normal] tracking-[0.04em]">
            <span className="font-medium text-(--accent)">05</span>
            <span className="text-hint">Key decisions</span>
          </p>
        </Reveal>
        <div>
          <ScrollWords
            as="h2"
            segments={['The calls that shaped the product.']}
            className="text-[clamp(30px,3.4vw,40px)] font-medium leading-[1.2] tracking-[-0.03em] text-text"
          />
          <RevealWords
            delay={0.05}
            text="For each one: what I chose, what I chose it over, what it cost, and how I’d know if I was wrong."
            className="mt-[15px] max-w-[760px] text-[17px] leading-[1.6] text-sub sm:text-[18px]"
          />
        </div>
      </div>
    </section>
  );
}

export function DecisionBlock({ d, n, last }: { d: Decision; n: number; last: boolean }) {
  const rows = [
    ['ALTERNATIVE CONSIDERED', d.insteadOf, false],
    ['TRADE-OFF', d.tradeOff, false],
    ['SUCCESS METRIC', d.howKnow, true],
  ] as const;
  return (
    <section id={`decision-${n}`} className={`${container} scroll-mt-24`}>
      <div className={`grid grid-cols-[minmax(0,1fr)] gap-10 pb-[71px] pt-12 lg:grid-cols-[minmax(0,560px)_minmax(0,640px)] lg:justify-between lg:gap-12 ${last ? '' : 'border-b border-line'}`}>
        <div>
          <Reveal as="p" className="flex flex-wrap gap-2.5 font-gmono text-[12px] leading-[normal] tracking-[0.04em]">
            <span className="font-medium text-text">DECISION {String(n).padStart(2, '0')}</span>
            <span className="text-hint">·</span>
            <span className="font-medium text-(--accent)">{d.solves}</span>
          </Reveal>
          <ScrollWords
            as="h3"
            segments={[d.title]}
            className="mt-6 text-[clamp(26px,2.6vw,34px)] font-medium leading-[1.2] tracking-[-0.02em] text-text"
          />
          <RevealWords text={d.body} delay={0.05} className="mt-5 text-[17px] leading-[1.6] text-sub" />
          <Reveal className={`${card} mt-6`}>
            {rows.map(([k, v, accent]) => (
              <div key={k} className="border-t border-line px-[21px] py-[17px] first:border-t-0">
                <p className={`font-gmono text-[10px] font-medium leading-[normal] tracking-[0.04em] ${accent ? 'text-(--accent)' : 'text-hint'}`}>{k}</p>
                <p className="mt-2 text-[15px] leading-[1.5] text-text">{v}</p>
              </div>
            ))}
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <ScreensPanel shots={d.screens} layout={LAYOUTS.decision} label={`${d.title} screens`} />
        </Reveal>
      </div>
    </section>
  );
}

/* ── Edge states ──────────────────────────────────────────────────────── */

export function EdgeStates({ c }: { c: CaseStudy }) {
  return (
    <CaseSection
      num="06"
      label="When things go wrong"
      title={c.edge.title}
      desc={c.edge.desc}
      full={
        <ScreensPanel
          shots={c.edge.screens}
          layout={c.edge.screens.length === 3 ? LAYOUTS.edge3 : LAYOUTS.edge5}
          label={`${c.name} edge states`}
        />
      }
    />
  );
}

/* ── System ───────────────────────────────────────────────────────────── */

export function System({ c }: { c: CaseStudy }) {
  return (
    <CaseSection num="07" label="The system" title={c.system.title} desc={c.system.desc}>
      <Stagger className="mt-[62px] grid grid-cols-2 gap-4 md:grid-cols-4">
        {c.system.swatches.map((s) => (
          <motion.div
            key={s.name}
            variants={fadeUp}
            className={`${card} group/sw overflow-hidden transition-transform duration-500 ease-soft hover:-translate-y-1`}
          >
            <div className="h-24 overflow-hidden">
              <div
                className={`h-full origin-bottom transition-transform duration-700 ease-soft group-hover/sw:scale-y-[1.08] ${s.outlined ? 'border-b border-line' : ''}`}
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
        {c.system.facts.map((f) => (
          <motion.span
            key={f}
            variants={fadeUp}
            className="rounded-full border border-line bg-white px-[15px] py-[9px] text-[14px] font-medium leading-[normal] text-sub"
          >
            {f}
          </motion.span>
        ))}
      </Stagger>
    </CaseSection>
  );
}

/* ── Looking back ─────────────────────────────────────────────────────── */

export function LookingBack({ c }: { c: CaseStudy }) {
  return (
    <CaseSection num="08" label="Looking back">
      <ScrollWords
        offset={['start 0.85', 'end 0.55']}
        segments={[c.lookingBack]}
        className="text-[clamp(20px,2.1vw,26px)] font-medium leading-[1.45] tracking-[-0.01em] text-text"
      />
    </CaseSection>
  );
}

/* ── More screens ─────────────────────────────────────────────────────── */

export function MoreScreens({ c }: { c: CaseStudy }) {
  return (
    <CaseSection
      num="09"
      label="More screens"
      title={c.more.title}
      desc={c.more.desc}
      full={<ScreensPanel shots={c.more.screens} layout={LAYOUTS.more} label={`More ${c.name} screens`} />}
    />
  );
}

/* ── Next case study ──────────────────────────────────────────────────── */

export function NextCase({ c }: { c: CaseStudy }) {
  const next = c.next === 'campusshelf' ? CAMPUS : CASE_STUDIES[c.next];
  return (
    <section className={`${container} pb-24`}>
      <Reveal>
        <div className={`${card} group/next relative flex flex-col gap-8 rounded-[24px] p-7 sm:p-[49px] md:flex-row md:items-center md:justify-between`}>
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

