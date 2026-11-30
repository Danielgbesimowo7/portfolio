import type { Site } from '../components/PageBoard';
import { VANTA_SITE_URL } from './site';
import vantaDesktop from '../assets/v2/web_vanta_desktop.webp';
import vantaMobile from '../assets/v2/web_vanta_mobile.webp';
import resolveDesktop from '../assets/play/resolve-desktop.webp';
import resolveMobile from '../assets/play/resolve-mobile.webp';

/** Full-page screenshots of the landing pages, for the Landing pages page. */
export const VANTA_SITE: Site = {
  name: 'Vanta',
  url: 'vanta-landing-eight.vercel.app',
  desktop: vantaDesktop,
  dRatio: 8114 / 1440,
  mobile: vantaMobile,
  mRatio: 7794 / 430,
  split: 0.547, // the gap before "Every number, explained."
};

export const RESOLVE_SITE: Site = {
  name: 'Resolve',
  url: 'resolve-theta-nine.vercel.app',
  desktop: resolveDesktop,
  dRatio: 9946 / 1440,
  mobile: resolveMobile,
  mRatio: 14317 / 600,
  split: 0.49, // a gap between sections near the middle
};

export const VANTA_LINKS = { site: VANTA_SITE_URL };

export const RESOLVE_LINKS = {
  site: 'https://resolve-theta-nine.vercel.app/',
  figma: 'https://www.figma.com/design/BeU73qhFYrRkeIhrxWFzdX/Resolve--Copy-?node-id=0-1&t=Of2if62HMnuyfaff-1',
};
