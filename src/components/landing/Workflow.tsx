import { siClaude, siFigma, siGithub, siNotion, siReact, siTailwindcss, siTypescript, siVercel } from '../../lib/brandIcons';
import openaiSvg from '../../assets/tools/codex.svg?raw';
import { Reveal } from '../../lib/motion';
import { WorkflowStages } from './WorkflowStages';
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
  notion: { name: 'Notion', color: '#000000', path: siNotion.path },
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
    body: 'Understand the problem, question the assumptions and sharpen the brief before a single pixel.',
    tools: ['notion', 'figma'],
  },
  {
    n: '02',
    title: 'Design',
    body: 'Flows, interface and design systems in Figma, with every state accounted for: empty, loading, error and success.',
    tools: ['figma'],
  },
  {
    n: '03',
    title: 'Build',
    body: 'Working prototypes in React and TypeScript, so ideas get tested in the browser, not just on the canvas.',
    tools: ['react', 'typescript', 'tailwind'],
  },
  {
    n: '04',
    title: 'Ship',
    body: 'Versioned, deployed and refined in quick cycles, because a product keeps being designed after launch.',
    tools: ['github', 'vercel'],
  },
];

export function Workflow() {
  return (
    <section id="workflow" className={`${container} pb-[109px]`}>
      <SectionHead
        label="How I work"
        title="Considered *by hand.* Built at speed."
        desc="I work with a modern, AI-assisted workflow, so ideas reach a working build quickly. The thinking, the decisions and the details stay with me."
      />

      <div className="mt-14 lg:mt-[72px]">
        <WorkflowStages
          stages={STAGES.map((st) => ({
            ...st,
            tools: st.tools.map((k) => (
              <span
                key={k}
                className="group/chip flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-2 pr-3 text-[13px] font-medium leading-[normal] text-text"
              >
                <span className="text-text group-hover/chip:hidden">
                  <Logo tool={TOOLS[k]} size={15} />
                </span>
                <span className="hidden group-hover/chip:block">
                  <Logo tool={TOOLS[k]} size={15} colored />
                </span>
                {TOOLS[k].name}
              </span>
            )),
          }))}
        />
      </div>

      {/* toolbelt */}
      <Reveal className="mt-14 overflow-hidden rounded-[24px] border border-line bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <p className="font-gmono text-[12px] leading-[normal] tracking-[0.04em] text-hint">TOOLBELT</p>
          <p className="max-w-[360px] text-[15px] leading-[1.5] text-sub sm:text-right">This site was designed in Figma and built in React and TypeScript.</p>
        </div>
        <div className="-mx-6 mt-6 sm:-mx-8">
          <ToolOrbit />
        </div>
      </Reveal>
    </section>
  );
}
