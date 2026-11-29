import type { Item } from './items';

/** "Visit site ↗" and "Figma file ↗" for live websites. Both open in a new tab. */
export function LiveLinks({ links, className = '' }: { links: NonNullable<Item['links']>; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <a
        href={links.site}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-text px-4 py-2.5 text-[14px] font-medium leading-[normal] text-white transition-transform duration-300 ease-soft hover:-translate-y-0.5"
      >
        <span className="size-1.5 animate-pulse rounded-full bg-live" />
        Visit site <span aria-hidden>↗</span>
      </a>
      {links.figma && (
        <a
          href={links.figma}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-[14px] font-medium leading-[normal] text-text transition-colors duration-300 hover:border-[#d6d6d3]"
        >
          Figma file <span aria-hidden>↗</span>
        </a>
      )}
    </div>
  );
}
