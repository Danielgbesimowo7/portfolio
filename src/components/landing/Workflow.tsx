import { motion } from 'motion/react';
import { siClaude, siFigma, siGithub, siReact, siTailwindcss, siTypescript, siVercel } from 'simple-icons';
import openaiSvg from '../../assets/tools/codex.svg?raw';
import { ease, fadeUp, Reveal, stagger } from '../../lib/motion';
import { ToolOrbit } from './ToolOrbit';
import { SectionHead, container } from './ui';

const OPENAI_PATH = /\sd="([^"]+)"/.exec(openaiSvg)?.[1];

/* ── Tools ────────────────────────────────────────────────────────────────
 * Stage chips use single-colour marks that light up in brand colour on hover. The OpenAI mark
 * comes from the logo in the Figma file; the rest come from Simple Icons (CC0).
 */

type Tool = { name: string; color: string; path?: string; src?: string; mono?: string };

const TOOLS = {
  figma: { name: 'Figma', color: '#F24E1E', path: siFigma.path },
  claude: { name: 'Claude', color: '#D97757', path: siClaude.path },
  claudeCode: { name: 'Claude Code', color: '#D97757', path: siClaude.path },
  chatgpt: { name: 'ChatGPT', color: '#10A37F', path: OPENAI_PATH },
  codex: { name: 'Codex', color: '#111111', path: OPENAI_PATH },
  github: { name: 'GitHub', color: '#181717', path: siGithub.path },
  vercel: { name: 'Vercel', color: '#000000', path: siVercel.path },
  react: { name: 'React', color: '#149ECA', path: siReact.path },
  typescript: { name: 'TypeScript', color: '#3178C6', path: siTypescript.path },
  tailwind: { name: 'Tailwind CSS', color: '#06B6D4', path: siTailwindcss.path },
} satisfies Record<string, Tool>;

type Key = keyof typeof TOOLS;

function Logo({ tool, size = 20, colored = false }: { tool: Tool; size?: number; colored?: boolean }) {
  if (tool.src) return <img src={tool.src} alt="" width={size} height={size} className="block" />;
  if (tool.path)
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="block transition-colors duration-300" style={{ fill: colored ? tool.color : 'currentColor' }}>
        <path d={tool.path} />
      </svg>
    );
  return (
    <span
      aria-hidden
      className="grid place-items-center rounded-[6px] font-gmono font-medium leading-none text-white transition-colors duration-300"
      style={{ width: size, height: size, fontSize: size * 0.36, backgroundColor: colored ? tool.color : '#111' }}
    >
      {tool.mono}
    </span>
  );
}

/* ── Workflow ─────────────────────────────────────────────────────────── */

const STAGES: { n: string; title: string; body: string; tools: Key[] }[] = [
  {
    n: '01',
    title: 'Frame',
    body: 'Synthesise the problem, pressure-test assumptions and sharpen the brief before a single pixel.',
    tools: ['claude', 'chatgpt'],
  },
  {
    n: '02',
    title: 'Design',
    body: 'Flows, interface and systems in Figma, with AI generating copy variants and auditing edge states.',
    tools: ['figma', 'claude'],
  },
  {
    n: '03',
    title: 'Build',
    body: 'Real, working prototypes in React and TypeScript, paired with Claude Code and Codex.',
    tools: ['claudeCode', 'codex', 'react', 'typescript'],
  },
  {
    n: '04',
    title: 'Ship',
    body: 'Versioned on GitHub, deployed on Vercel, iterated on in hours rather than weeks.',
    tools: ['github', 'vercel'],
  },
];

export function Workflow() {
  return (
    <section id="workflow" className={`${container} pb-[109px]`}>
      <SectionHead
        label="How I work"
        title="Designed by hand. Accelerated by AI."
        desc="AI takes the busywork out of research, writing and code, so more of my time goes into judgement: what to build, what to cut, and how it should feel. Every decision is still mine."
      />

      {/* the four stages, joined by a line that draws itself in */}
      <div className="relative mt-14 lg:mt-[72px]">
        <motion.div
          aria-hidden
          className="absolute left-0 right-0 top-[27px] hidden h-px origin-left bg-line lg:block"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 1.4, ease }}
        />
        <motion.ol
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-10% 0px' }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: stagger * 2 } } }}
        >
          {STAGES.map((st) => (
            <motion.li key={st.n} variants={fadeUp} className="relative">
              <span className="relative z-10 grid size-[54px] place-items-center rounded-full border border-line bg-paper font-gmono text-[12px] font-medium text-text">
                {st.n}
              </span>
              <div className="mt-5 rounded-[20px] border border-line bg-white p-6 transition-[transform,box-shadow] duration-500 ease-soft hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.25)]">
                <h3 className="text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-text">{st.title}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.55] text-sub">{st.body}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {st.tools.map((k) => (
                    <li
                      key={k}
                      className="group/chip flex items-center gap-2 rounded-full border border-line bg-paper py-1.5 pl-2 pr-3 text-[13px] font-medium leading-[normal] text-text"
                    >
                      <span className="text-text group-hover/chip:hidden">
                        <Logo tool={TOOLS[k]} size={15} />
                      </span>
                      <span className="hidden group-hover/chip:block">
                        <Logo tool={TOOLS[k]} size={15} colored />
                      </span>
                      {TOOLS[k].name}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </div>

      {/* toolbelt */}
      <Reveal className="mt-14 overflow-hidden rounded-[24px] border border-line bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <p className="font-gmono text-[12px] leading-[normal] tracking-[0.04em] text-hint">TOOLBELT</p>
          <p className="max-w-[360px] text-[15px] leading-[1.5] text-sub sm:text-right">This site was designed in Figma and built with React, TypeScript and Claude Code.</p>
        </div>
        <div className="-mx-6 mt-6 sm:-mx-8">
          <ToolOrbit />
        </div>
      </Reveal>
    </section>
  );
}
