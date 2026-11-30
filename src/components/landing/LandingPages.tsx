import { Reveal } from '../../lib/motion';
import { VANTA_SITE_URL } from '../../data/site';
import { PageBoard, type Site } from '../PageBoard';
import { Button, SectionHead, container } from './ui';
import desktopShot from '../../assets/v2/web_vanta_desktop.webp';
import mobileShot from '../../assets/v2/web_vanta_mobile.webp';

export const VANTA_SITE: Site = {
  name: 'Vanta',
  url: 'vanta.app',
  desktop: desktopShot,
  dRatio: 8114 / 1440,
  mobile: mobileShot,
  mRatio: 7794 / 430,
  split: 0.547, // the gap before "Every number, explained."
};

/** The Vanta marketing site, shown as a whole page on a board rather than scrolled in a frame. */
export function LandingPages() {
  return (
    <section className={container}>
      <SectionHead
        num="04"
        label="Landing pages"
        size="md"
        title="Vanta, on the web."
        desc="The marketing site for Vanta. It has to explain a wallet, an exchange and Smart Split before anyone downloads anything."
        action={
          VANTA_SITE_URL !== '#' ? (
            <Button to={VANTA_SITE_URL} size="sm" arrow="→">
              View landing page
            </Button>
          ) : undefined
        }
      />

      <Reveal className="mt-10 sm:mt-[52px]">
        <PageBoard site={VANTA_SITE} />
      </Reveal>
    </section>
  );
}
