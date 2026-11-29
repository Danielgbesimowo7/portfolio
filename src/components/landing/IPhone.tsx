import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import shadowMd from '../../assets/v2/floating-shadow.svg';
import shadowSm from '../../assets/v2/floating-shadow-sm.svg';
import shadowLg from '../../assets/v2/floating-shadow-lg.svg';

/** Design units of the 244 × 501 phone in the Figma file; every other size is a uniform scale of it. */
const BASE_W = 244;
const BASE_H = 501;

const SHADOWS = { sm: shadowSm, md: shadowMd, lg: shadowLg } as const;
const WIDTHS = { sm: 174, md: 244, lg: 256 } as const;

export type PhoneSize = keyof typeof WIDTHS;

/**
 * iPhone mockup: titanium frame, side buttons, bezel, screen, Dynamic Island and the
 * blurred floating shadow underneath. Pass `float` (an index) to make it idle-float,
 * with the shadow shrinking in time so it reads as one object.
 */
export function IPhone({
  src,
  alt = '',
  size = 'md',
  width,
  float,
  children,
}: {
  src?: string;
  alt?: string;
  size?: PhoneSize;
  /** exact width in px; overrides `size` */
  width?: number;
  /** index used to offset the idle float; omit for a still phone */
  float?: number;
  /** custom screen content (replaces `src`) */
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const w = width ?? WIDTHS[size];
  const s = w / BASE_W;
  const shadow = SHADOWS[w < 185 ? 'sm' : w > 250 ? 'lg' : 'md'];
  const px = (n: number) => n * s;
  const floating = float !== undefined && !reduce;
  const loop = { duration: 5, repeat: Infinity, ease: 'easeInOut' as const, delay: (float ?? 0) * 0.6 };

  const button = (left: number, top: number, height: number) => (
    <div
      className="absolute bg-[#5a5a60]"
      style={{ left: px(left), top: px(top), width: px(2.6), height: px(height), borderRadius: px(1.3) }}
    />
  );

  return (
    <div className="relative shrink-0" style={{ width: px(BASE_W), height: px(BASE_H) }}>
      {/* floating shadow */}
      <motion.div
        aria-hidden
        className="absolute"
        style={{ left: px(24.4), top: px(518.5), width: px(195.2), height: px(16.334) }}
        animate={floating ? { scaleX: [1, 0.92, 1], opacity: [0.9, 0.7, 0.9] } : undefined}
        transition={loop}
      >
        <div className="absolute inset-[-123.08%_-10.3%]">
          <img alt="" src={shadow} className="block size-full max-w-none" />
        </div>
      </motion.div>

      <motion.div className="absolute inset-0" animate={floating ? { y: [0, -6, 0] } : undefined} transition={loop}>
        {button(3.9, 85.17, 20.04)}
        {button(3.9, 125.25, 37.575)}
        {button(3.9, 172.85, 37.575)}
        {button(237.5, 135.27, 55.11)}
        <div
          className="absolute border-solid border-[rgba(138,138,144,0.7)] bg-[#4a4a4f]"
          style={{ left: px(5.5), top: px(5.5), width: px(233), height: px(490), borderRadius: px(40.775), borderWidth: px(0.6) }}
        />
        <div
          className="absolute bg-[#0b0b0c]"
          style={{ left: px(7.7), top: px(7.7), width: px(228.6), height: px(485.6), borderRadius: px(38.575) }}
        />
        <div
          className="absolute overflow-hidden"
          style={{ left: px(12), top: px(12), width: px(220), height: px(477), borderRadius: px(34.275) }}
        >
          {children ?? (
            <img alt={alt} src={src} loading="lazy" draggable={false} className="absolute inset-0 size-full max-w-none object-cover" />
          )}
        </div>
        <div
          className="absolute rounded-full bg-black"
          style={{ left: px(91.2), top: px(18.5), width: px(61.6), height: px(18.04) }}
        />
      </motion.div>
    </div>
  );
}
