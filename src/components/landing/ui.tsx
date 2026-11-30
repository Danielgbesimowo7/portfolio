import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../../lib/motion';
import { ScrollWords } from './ScrollWords';
import { RevealWords } from './RevealWords';

/** 1248px content column with 24px gutters below that. */
export const container = 'mx-auto w-full max-w-[1296px] px-6';

type Arrow = '→' | '↓' | '↗';
/** Where the arrow lands in the rolled-in copy, so it reads as nudging forward. */
const arrowNudge: Record<Arrow, string> = {
  '→': 'translate-x-[3px]',
  '↓': 'translate-y-[2px]',
  '↗': 'translate-x-[2px] -translate-y-[2px]',
};

/**
 * Pill button with a sleek hover: a fill sweeps up from below while the label rolls up and a
 * copy rolls in, already in the hover colour. Transforms only. Internal paths render a router
 * Link, everything else an anchor.
 */
export function Button({
  to,
  children,
  variant = 'light',
  size = 'md',
  arrow,
  className = '',
  download,
}: {
  to: string;
  children: ReactNode;
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'nav';
  arrow?: Arrow;
  className?: string;
  download?: boolean;
}) {
  const t = 'transition-transform duration-500 ease-soft';
  const cls = [
    'group/btn relative isolate inline-flex shrink-0 items-center overflow-hidden whitespace-nowrap rounded-full font-medium leading-[normal]',
    'transition-[transform,border-color] duration-300 ease-soft active:scale-[0.97]',
    size === 'md' ? 'px-[22px] py-[14px] text-[15px]' : size === 'nav' ? 'px-[22px] py-[13px] text-[14px]' : 'px-5 py-3 text-[14px]',
    variant === 'dark' ? 'bg-text text-white' : `border border-line bg-white text-text group-hover/btn:border-text group-focus-visible/btn:border-text`,
    className,
  ].join(' ');
  const label = (nudge: boolean) => (
    <>
      <span>{children}</span>
      {arrow && <span className={nudge ? arrowNudge[arrow] : ''}>{arrow}</span>}
    </>
  );
  const content = (
    <>
      {/* the sweep: an oval rising from below, so its leading edge is curved */}
      <span
        aria-hidden
        className={`absolute inset-x-[-15%] top-full -z-10 h-[180%] rounded-[50%] ${
          variant === 'dark' ? 'bg-brand' : 'bg-text'
        } ${t} group-hover/btn:-translate-y-[78%] group-focus-visible/btn:-translate-y-[78%]`}
      />
      <span className="relative block overflow-hidden">
        <span className={`flex items-center gap-2 ${t} group-hover/btn:-translate-y-full group-focus-visible/btn:-translate-y-full`}>{label(false)}</span>
        <span
          aria-hidden
          className={`absolute inset-0 flex translate-y-full items-center gap-2 text-white ${t} group-hover/btn:translate-y-0 group-focus-visible/btn:translate-y-0`}
        >
          {label(true)}
        </span>
      </span>
    </>
  );
  // files (like the résumé PDF) must bypass the router, or it would render the home page
  const external = /^(https?:|mailto:|tel:)/.test(to) || /\.pdf$/.test(to) || to === '#' || download;
  if (external) {
    return (
      <a
        href={to}
        className={cls}
        download={download || undefined}
        {...(to.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {content}
      </a>
    );
  }
  return (
    <Link to={to} className={cls}>
      {content}
    </Link>
  );
}

/** Text link whose underline grows from the left on hover. */
export function UnderlineLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a
      href={href}
      {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={`group/link relative inline-block ${className}`}
    >
      {children}
      <span
        aria-hidden
        className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-500 ease-soft group-hover/link:scale-x-100"
      />
    </a>
  );
}

export function Rule() {
  return <div className="h-px w-full bg-line" />;
}

export function Eyebrow({ num, label }: { num?: string; label: string }) {
  return (
    <p className="flex gap-2.5 font-gmono text-[12px] uppercase leading-[normal] tracking-[0.04em]">
      {num && <span className="font-medium text-text">{num}</span>}
      <span className="text-hint">{label}</span>
    </p>
  );
}

/** Numbered caption under a screen: `01  Find something`. */
export function Caption({ num, children, className = '' }: { num: string; children: ReactNode; className?: string }) {
  return (
    <p className={`flex items-center gap-2 whitespace-nowrap leading-[normal] ${className}`}>
      <span className="font-gmono text-[11px] text-hint">{num}</span>
      <span className="text-[13px] font-medium text-sub">{children}</span>
    </p>
  );
}

/**
 * Section opening: rule, eyebrow, then the title on the left and the description
 * (plus an optional action) in the 460px right-hand column.
 */
export function SectionHead({
  num,
  label,
  title,
  size = 'lg',
  desc,
  action,
  rule = true,
}: {
  rule?: boolean;
  num?: string;
  label: string;
  title: string;
  size?: 'lg' | 'md';
  desc?: string;
  action?: ReactNode;
}) {
  return (
    <div>
      {rule && <Rule />}
      <Reveal className="pt-[88px]">
        <Eyebrow num={num} label={label} />
      </Reveal>
      <div className={`flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-12 ${size === 'lg' ? 'mt-[17px]' : 'mt-[13px]'}`}>
        <ScrollWords
          as="h2"
          segments={[title]}
          className={`font-medium leading-[normal] text-text ${
            size === 'lg'
              ? '-ml-0.5 text-[clamp(34px,4.2vw,48px)] tracking-[-0.03em]'
              : 'text-[clamp(30px,3.6vw,40px)] tracking-[-0.02em] lg:w-[640px]'
          }`}
        />
        {(desc || action) && (
          <div className="flex w-full max-w-[460px] shrink-0 flex-col items-start gap-[26px] lg:mt-2">
            {desc && (
              <RevealWords
                text={desc}
                delay={0.1}
                className={`text-[17px] text-sub sm:text-[18px] ${size === 'lg' ? 'leading-[1.6]' : 'leading-[normal]'}`}
              />
            )}
            {action && <Reveal delay={0.25}>{action}</Reveal>}
          </div>
        )}
      </div>
    </div>
  );
}
