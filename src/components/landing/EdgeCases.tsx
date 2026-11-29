import { motion } from 'motion/react';
import { fadeUp, stagger } from '../../lib/motion';
import { IPhone } from './IPhone';
import { SectionHead, container } from './ui';
import gConflict from '../../assets/v2/g_conflict.png';
import rFailed from '../../assets/v2/r_failed.png';
import vExpired from '../../assets/v2/v_expired.png';
import vFailed from '../../assets/v2/v_failed.png';
import gOffline from '../../assets/v2/g_offline.png';
import rSyncEmpty from '../../assets/v2/r_syncempty.png';

const STATES = [
  { src: gConflict, product: 'GADAR', caption: 'The vote picked a time that doesn’t work' },
  { src: rFailed, product: 'REVA', caption: 'Instagram wouldn’t connect' },
  { src: vExpired, product: 'VANTA', caption: 'The locked rate ran out' },
  { src: vFailed, product: 'VANTA', caption: 'A transfer didn’t go through' },
  { src: gOffline, product: 'GADAR', caption: 'No connection' },
  { src: rSyncEmpty, product: 'REVA', caption: 'Still syncing, nothing to show yet' },
];

export function EdgeCases() {
  return (
    <section className={`${container} pb-[109px]`}>
      <SectionHead
        label="Edge cases"
        title="I design the bad days too."
        desc="Offline, failed, empty, expired. These are the moments that decide whether people trust a product, so they get the same rigour as the happy path."
      />
      <motion.ul
        className="no-scrollbar -mx-6 mt-12 flex snap-x snap-mandatory gap-[33.6px] overflow-x-auto px-6 pt-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-y-14 sm:overflow-visible sm:px-0 lg:mt-[33px] lg:grid-cols-6"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
      >
        {STATES.map((s) => (
          <motion.li key={s.src} variants={fadeUp} className="flex w-[180px] shrink-0 snap-start flex-col sm:w-auto">
            <div className="flex justify-center sm:justify-start sm:pl-[3px]">
              <IPhone src={s.src} alt={`${s.product}: ${s.caption}`} size="sm" />
            </div>
            <p className="mt-14 font-gmono text-[10px] font-medium leading-[normal] tracking-[0.04em] text-hint">{s.product}</p>
            <p className="mt-1 max-w-[180px] text-[14px] font-medium leading-[1.4] text-text">{s.caption}</p>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
