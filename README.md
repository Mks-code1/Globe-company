# Globe Contracting Company — website

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · next-intl (en / ar) · GSAP + Lenis + Motion.

Source of truth for every visual decision: `docs/design-system.md`, `app/tokens.css`, `lib/motion.ts`.
Original copy: `docs/globe-company-content.md`.

## Run

```bash
npm install
npm run dev      # http://localhost:3000  -> redirects to /en  (dev harness: /en/dev/primitives)
npm run build    # needs internet access to fonts.googleapis.com (next/font/google)
```

Copy `.env.example` to `.env.local` and fill it in before building the contact form.

## Structure

| Path | What |
|---|---|
| `app/[locale]/` | All routes (`/en/...`, `/ar/...`). The root layout (html, fonts, providers) lives here. |
| `app/global-not-found.tsx` | Server-rendered 404 for unmatched URLs (English; enabled via `experimental.globalNotFound`). |
| `app/tokens.css` | Design tokens (copy of `docs/tokens.css`). Imported by `app/globals.css`. |
| `lib/motion.ts` | Easings, durations, distances, media queries. Single source for every animation. |
| `lib/gsap.ts` | Registers GSAP plugins once; `matchMedia` / `matchMediaAll` helpers; `markMotionRan()`. |
| `lib/head-script.ts` | Inline `<head>` script: `html[data-motion="ok"]` + 4 s failsafe. |
| `components/providers/` | `SmoothScroll` (Lenis, `useSmoothScroll().stop/start`), `MotionProvider`, `ScrollRefresh`. |
| `components/shell/` | Header, MenuButton + MenuPanel, Footer, LangSwitcher, SkipLink. |
| `components/motion/` | RevealText, RevealImage, Parallax, Marquee, MagneticButton, CursorLabel, SectionHeader, PageEnter, Lightbox (each file starts with a usage comment). |
| `components/ui/` | Button, Arrow, Dialog and Accordion (Radix, restyled with tokens). |
| `components/img.tsx` | `next/image` wrapper that requires meaningful alt text. |
| `content/` | `site.json`, `certificates.json`, `process.json`, `projects/*.json` + zod schema (`content/schema.ts`). |
| `i18n/`, `messages/` | next-intl routing, request config, `en.json`, `ar.json` (empty = falls back to English). |
| `proxy.ts` | Locale routing (Next 16 name for middleware). |
| `public/images/` | Same folder names as the old site. Drop the real images here. |

## Rules (from the design system)

- Components use semantic utilities only (`bg-bg`, `text-fg`, `bg-accent` ...). No raw hex.
- Logical CSS only (`ms-*`, `pe-*`, `text-start`, `inset-inline-*`). Never left/right.
- Animate only `transform`, `opacity`, `clip-path`. Arabic text is split by words/lines, never characters.
- Every string comes from `messages/*.json`.

## Notes

- The header uses `public/images/logo.png` exactly as supplied (black G): it is faint on the dark header background, which is visible in the approved mockup too. If that becomes a problem, ask for a white-G version of the logo.
- Home media is TEMPORARY: `public/images/hero/` and `public/images/icons/temp-*` were cut from the approved mockup. Swap the paths in `content/home.json` for Globe's real photos and icons (add `hero.video` for the Watch Our Work button).
- `/[locale]/dev/primitives` (dev only, noindex, not in the sitemap) and `public/images/dev/` are removed in Prompt 08.
- Interaction magnitudes the design system does not specify live in `INTERACTION` in `lib/motion.ts`.
