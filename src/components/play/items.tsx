import type { ReactNode } from 'react';
import { AppStoreCover, GadarFilmCover, LandingCover, ResolveCover, RevaFilmCover, VantaFilmCover } from './Covers';
import type { Film } from './VideoModal';

/* The Play pieces, shared by the Exhibition and the Index. Newest first. */

export type Kind = 'landing' | 'app' | 'motion' | 'live';

export type Item = {
  id: string;
  kind: Kind;
  title: string;
  sub: string;
  wide?: boolean;
  cover: ReactNode;
  film?: Film;
  /** white play pill, for dark covers */
  lightPill?: boolean;
  /** live websites: the site itself, and its design file */
  links?: { site: string; figma?: string };
  /** pieces with their own page open it instead of the viewer */
  page?: string;
};

export const TAG: Record<Kind, string> = { landing: 'LANDING PAGE', app: 'APP SCREENS', motion: 'MOTION', live: 'LIVE WEBSITE' };

/** design size of each cover composition */
export const coverSize = (item: Item) => (item.wide ? { w: 1248, h: 560 } : { w: 612, h: 380 });

export const ITEMS: Item[] = [
  {
    id: 'resolve-live',
    kind: 'live',
    title: 'Resolve — live website',
    sub: 'AI customer support platform · designed in Figma, built in React, live on Vercel',
    wide: true,
    cover: <ResolveCover />,
    links: {
      site: 'https://resolve-theta-nine.vercel.app/',
      figma: 'https://www.figma.com/design/BeU73qhFYrRkeIhrxWFzdX/Resolve--Copy-?node-id=0-1&t=Of2if62HMnuyfaff-1',
    },
  },
  {
    id: 'vanta-landing',
    kind: 'landing',
    title: 'Vanta — marketing site',
    sub: 'Desktop and mobile · explains the wallet, exchange and Smart Split',
    wide: true,
    cover: <LandingCover />,
    page: '/landing-pages',
  },
  {
    id: 'gadar-film',
    kind: 'motion',
    title: 'Gadar — product film',
    sub: 'From group chat to plan · 24s',
    cover: <GadarFilmCover />,
    film: { src: '/videos/gadar-film.mp4', title: 'Gadar — product film', sub: 'From group chat to plan · 24s' },
  },
  {
    id: 'reva-film',
    kind: 'motion',
    title: 'Reva — product film',
    sub: 'Revenue that explains itself · 24s',
    cover: <RevaFilmCover />,
    lightPill: true,
    film: { src: '/videos/reva-film.mp4', title: 'Reva — product film', sub: 'Revenue that explains itself · 24s' },
  },
  {
    id: 'vanta-film',
    kind: 'motion',
    title: 'Vanta — product film',
    sub: 'Money in sync · 24s',
    cover: <VantaFilmCover />,
    film: { src: '/videos/vanta-film.mp4', title: 'Vanta — product film', sub: 'Money in sync · 24s' },
  },
  { id: 'gadar-app', kind: 'app', title: 'Gadar — App Store screenshots', sub: 'Four shots, one idea each', cover: <AppStoreCover project="gadar" />, page: '/app-store' },
  { id: 'reva-app', kind: 'app', title: 'Reva — App Store screenshots', sub: 'Headlines written to be read in two seconds', cover: <AppStoreCover project="reva" />, page: '/app-store' },
  { id: 'vanta-app', kind: 'app', title: 'Vanta — App Store screenshots', sub: 'Rates, fees and recipients, shown upfront', cover: <AppStoreCover project="vanta" />, page: '/app-store' },
];
