import type { Site } from '../components/PageBoard';
import { VANTA_SITE_URL } from './site';
import vantaDesktop from '../assets/v2/web_vanta_desktop.webp';
import vantaMobile from '../assets/v2/web_vanta_mobile.webp';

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


export const VANTA_LINKS = { site: VANTA_SITE_URL };

