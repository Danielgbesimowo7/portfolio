# Daniel Gbesimowo — Portfolio

React + TypeScript + Tailwind CSS v4, animated with [Motion](https://motion.dev) and smooth-scrolled with [Lenis](https://lenis.dev).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs to dist/
```

- `src/pages/` — Home (the landing page) and the case-study page (`/work/gadar`, `/work/reva`, `/work/vanta`)
- `src/components/landing/` — landing-page sections (light theme)
- `src/components/case/` — case-study sections; `ScreensPanel.tsx` holds the exact phone layouts from Figma
- `src/data/caseStudies.ts` — all case-study copy (one object per project); screens are referenced by asset name
- `src/assets/v2/` — every screen and image, as WebP
- `src/lib/motion.tsx` — motion tokens: one curve (`ease`), `dur.fast/base/slow`, `stagger`, `rise`, and `Reveal`
- `src/lib/lenis.ts` — smooth scroll (off for reduced-motion users)
- `src/data/site.ts` — links, résumé, photos and videos
- `src/index.css` — design tokens (colours, fonts, `ease-soft`)

## Product films

The three 24-second films live in `public/videos/` (`gadar-film.mp4`, `reva-film.mp4`, `vanta-film.mp4`). They play in the home page's Motion player and on `/play`.

## To do before launch (all in `src/data/site.ts`)

- LinkedIn, X and WhatsApp URLs, and your X handle
- `RESUME_URL` — e.g. put `resume.pdf` in `/public` and set `'/resume.pdf'`
- `VANTA_SITE_URL` — the live Vanta landing page
- `OFF_CLOCK_PHOTOS` — the four "When I'm not in Figma" photos
