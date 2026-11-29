import { motion } from 'motion/react';
import { fadeUp, stagger } from '../../lib/motion';
import { screen } from '../../lib/screens';
import type { Shot } from '../../data/caseStudies';
import { ScaleBox } from '../ScaleBox';
import { IPhone } from '../landing/IPhone';
import { Caption } from '../landing/ui';

/**
 * A grey panel of phones, laid out exactly as in the Figma frame. `xs`/`ys` are each phone's
 * offset inside the panel; captions sit `captionGap` px below the phone. At md and up the whole
 * composition is scaled to fit; on small screens it becomes a swipeable row.
 */
export type PanelLayout = {
  w: number;
  h: number;
  phone: number;
  xs: number[];
  ys: number[] | number;
  captionGap?: number;
};

const phoneH = (w: number) => (w * 501) / 244;

/** Every panel shape used across the three case studies. */
export const LAYOUTS = {
  hero: { w: 1248, h: 560, phone: 208, xs: [43, 282, 520, 759, 997], ys: 40 },
  flow6: { w: 1248, h: 501, phone: 167, xs: [43, 242, 441, 640, 839, 1039], ys: 40, captionGap: 54 },
  flow5: { w: 1248, h: 574, phone: 199, xs: [44, 284, 525, 765, 1006], ys: 40, captionGap: 62 },
  decision: { w: 640, h: 641, phone: 239, xs: [43, 359], ys: 32, captionGap: 63 },
  edge5: { w: 1248, h: 553, phone: 190, xs: [43, 286, 529, 772, 1015], ys: 40, captionGap: 60 },
  edge3: { w: 1248, h: 627, phone: 222, xs: [235, 513, 791], ys: 40, captionGap: 67 },
  more: {
    w: 1248,
    h: 1193,
    phone: 200,
    xs: [56, 290, 524, 758, 992, 56, 290, 524, 758, 992],
    ys: [56, 92, 56, 92, 56, 629, 665, 629, 665, 629],
    captionGap: 45,
  },
} satisfies Record<string, PanelLayout>;

export function ScreensPanel({
  shots,
  layout,
  float = false,
  label,
}: {
  shots: Shot[] | string[];
  layout: PanelLayout;
  /** idle-float the phones (used for the header) */
  float?: boolean;
  label: string;
}) {
  const items: Shot[] = shots.map((s) => (typeof s === 'string' ? { s, caption: '' } : s));
  const ys = (i: number) => (Array.isArray(layout.ys) ? layout.ys[i] : layout.ys);
  const ph = phoneH(layout.phone);
  const showCaptions = layout.captionGap !== undefined;

  return (
    <div className="overflow-hidden rounded-[24px] bg-tile" role="group" aria-label={label}>
      {/* md and up: the exact composition, scaled to fit */}
      <div className="hidden md:block">
        <ScaleBox width={layout.w} height={layout.h}>
          <motion.div
            className="relative"
            style={{ width: layout.w, height: layout.h }}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-10% 0px' }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
          >
            {items.map((it, i) => (
              <motion.div key={`${it.s}-${i}`} variants={fadeUp} className="absolute" style={{ left: layout.xs[i], top: ys(i) }}>
                <IPhone src={screen(it.s)} alt={it.caption || it.s} width={layout.phone} float={float ? i : undefined} />
                {showCaptions && (
                  <div className="absolute -left-[3px]" style={{ top: ph + layout.captionGap! }}>
                    <Caption num={String(i + 1).padStart(2, '0')}>{it.caption}</Caption>
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        </ScaleBox>
      </div>

      {/* small screens: swipe through */}
      <div className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 py-8 md:hidden">
        {items.map((it, i) => (
          <div key={`${it.s}-${i}`} className="flex shrink-0 snap-center flex-col gap-[52px]">
            <IPhone src={screen(it.s)} alt={it.caption || it.s} width={Math.min(layout.phone, 200)} />
            {showCaptions && <Caption num={String(i + 1).padStart(2, '0')}>{it.caption}</Caption>}
          </div>
        ))}
      </div>
    </div>
  );
}
