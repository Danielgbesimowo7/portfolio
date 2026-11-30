import gym1 from '../assets/v2/life/gym-1.webp';
import gym2 from '../assets/v2/life/gym-2.webp';
import gym3 from '../assets/v2/life/gym-3.webp';
import gym4 from '../assets/v2/life/gym-4.webp';
import walks1 from '../assets/v2/life/walks-1.webp';
import walks2 from '../assets/v2/life/walks-2.webp';
import walks3 from '../assets/v2/life/walks-3.webp';
import walks4 from '../assets/v2/life/walks-4.webp';
import walks5 from '../assets/v2/life/walks-5.webp';
import walks6 from '../assets/v2/life/walks-6.webp';
import walks7 from '../assets/v2/life/walks-7.webp';
import food1 from '../assets/v2/life/food-1.webp';
import food2 from '../assets/v2/life/food-2.webp';
import food3 from '../assets/v2/life/food-3.webp';
import style1 from '../assets/v2/life/style-1.webp';
import style2 from '../assets/v2/life/style-2.webp';
import style3 from '../assets/v2/life/style-3.webp';
import style4 from '../assets/v2/life/style-4.webp';

/**
 * Personal links and media. The Figma file names these but doesn't include URLs or files —
 * replace the '#' placeholders and `null`s with the real thing.
 */
export const EMAIL = 'danielgbesimowo7@gmail.com';

/** Résumé PDF (e.g. put `resume.pdf` in /public and set this to '/resume.pdf'). */
export const RESUME_URL = '/resume.pdf';

export const LINKS = {
  linkedin: { label: 'LinkedIn', value: 'Daniel Gbesimowo', href: 'https://www.linkedin.com/in/daniel-ayodele-0099033a6' },
  x: { label: 'X (Twitter)', value: '@DanielAyodel7', href: 'https://x.com/DanielAyodel7' },
  // e.g. 'https://wa.me/234XXXXXXXXXX'
  whatsapp: { label: 'WhatsApp', value: 'Message me', href: '#' },
};

/** Used by the case-study pages. */
export const SOCIALS = [
  { label: 'LinkedIn', href: LINKS.linkedin.href },
  { label: 'X / Twitter', href: LINKS.x.href },
  { label: 'Résumé (PDF)', href: RESUME_URL },
];

/**
 * "Off the clock" photos. Each card cycles through its photos; an empty list shows the
 * "Add photo" slot. Import an image (4:5-ish, ~560px wide) and add it to the list.
 */
export const OFF_CLOCK_PHOTOS: Record<'gym' | 'walks' | 'food' | 'style', string[]> = {
  gym: [gym1, gym2, gym3, gym4],
  walks: [walks1, walks2, walks3, walks4, walks5, walks6, walks7],
  food: [food1, food2, food3],
  style: [style1, style2, style3, style4],
};

/** Live Vanta marketing site, for the "View landing page" button. */
export const VANTA_SITE_URL = 'https://vanta-landing-eight.vercel.app/';
