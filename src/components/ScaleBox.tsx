import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Renders a fixed-size design composition (width × height in design px) and scales it
 * uniformly to fit the available width. Used for art-directed plates whose layout only
 * works as a fixed composition (tilted phones, plotted figures).
 */
export function ScaleBox({
  width,
  height,
  className = '',
  upscale = false,
  children,
}: {
  width: number;
  height: number;
  className?: string;
  /** also scale above the design size, to fill a larger box */
  upscale?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setScale(upscale ? entry.contentRect.width / width : Math.min(1, entry.contentRect.width / width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, upscale]);

  return (
    <div ref={ref} className={`relative w-full ${className}`} style={{ maxWidth: upscale ? undefined : width, height: height * scale }}>
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width, height, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}
