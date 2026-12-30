# Oscar Corral Portfolio

This is a single-page-app portfolio website for product designer Oscar Corral. It presents an intro hero, selected projects with case study pages, an about section, a live San Diego clock footer, and a contact form.

## Features

- **Pages and routes**: Home (`/`), project case studies (`/projects/<slug>`), a social preview card canvas (`/preview-image`), and a not-found page for unknown URLs.
- **Dark and light themes**: Dark mode is the default on first visit. A toggle switch saves the visitor's choice in `localStorage` and applies it before the page paints.
- **Animations and visual effects**: An interactive 2D particle galaxy in the hero, a WebGL smoky nebula band behind the contact section (with a CSS gradient fallback), drifting radial glow orbs, scroll-triggered section reveals, horizontal page wipes between routes, button press/ripple effects, and a custom pointer on devices with a fine pointer and hover.
- **Contact form**: Available both inline in the Contact section and in a native `<dialog>` popup triggered from other pages. Includes validation, character limits, a hidden honeypot field, and `mailto:` fallback when no form endpoint is set.
- **Live footer clock**: Displays the current year and local time in San Diego (`America/Los_Angeles`) using `Intl.DateTimeFormat`, updating at the start of each minute and when the tab becomes visible.
- **Accessibility support**: Skip-to-content link, semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, keyboard focus traps and Escape handling in the mobile menu and contact dialog, visible focus rings, `inert` background handling while the mobile menu is open, and `prefers-reduced-motion` support across animations and transitions.

## Tech Stack

Major versions from `package.json`:

- **Framework**: React `19` (`react`, `react-dom`)
- **Language**: TypeScript `7` (`typescript`)
- **Styling**: Tailwind CSS `4` (`tailwindcss`, `@tailwindcss/vite`)
- **Build tool and dev server**: Vite `8` (`vite`, `@vitejs/plugin-react`)
- **Icons**: Lucide React `0` (`lucide-react` `^0.546.0`)

Installed packages not imported or referenced directly in the app code or scripts:

- `autoprefixer` (`devDependencies`, `^10.4.21`) — not referenced in any config or source file.
- `esbuild` (`devDependencies`, `^0.25.0`) — not referenced directly in any script or source file.
- `tsx` (`devDependencies`, `^4.21.0`) — not used by any script or source file.

## Getting Started

The project does not specify a required Node.js version in `package.json`. Note that a `bun.lock` file is present in the root; no `package-lock.json` is committed.

Install dependencies:

```bash
npm install
```

Scripts defined in `package.json`:

- Start the dev server on port 3000 (`0.0.0.0`):

```bash
npm run dev
```

- Build the production bundle into `dist`:

```bash
npm run build
```

- Preview the production build locally:

```bash
npm run preview
```

- Run the TypeScript type check:

```bash
npm run lint
```

- Remove `dist` and `server.js` (`server.js` does not exist in this repo):

```bash
npm run clean
```

## Environment Variables

Read by the code:

- `DISABLE_HMR` — read in `vite.config.ts` (`process.env.DISABLE_HMR`). When set to `"true"`, Vite disables hot module replacement and file watching during development. Set it in your shell or hosting/dev environment before running `npm run dev`.

Listed in `.env.example`, but not read anywhere in the codebase:

- `GEMINI_API_KEY` — no Gemini API code exists in this project.
- `APP_URL` — not read by any file in this project.

## Project Structure

```text
.
├── .env.example                 # Template env file (lists GEMINI_API_KEY and APP_URL, neither read by app code)
├── .gitignore                   # Ignores node_modules, build, dist, coverage, logs, and .env* files
├── bun.lock                     # Bun lockfile
├── index.html                   # HTML shell, SEO meta tags, Sora font links, and early theme boot script
├── metadata.json                # Workspace metadata file
├── package.json                 # Dependencies and npm scripts
├── tsconfig.json                # TypeScript compiler configuration
├── vercel.json                  # Rewrite rule sending extensionless routes to /index.html
├── vite.config.ts               # Vite config, React/Tailwind plugins, SEO/sitemap plugin, asset copy plugin
├── public/
│   ├── apple-touch-icon.png     # 180x180 touch icon referenced in index.html
│   ├── favicon.svg              # SVG favicon referenced in index.html
│   └── assets/
│       └── aistudio/
│           └── Portrait_001_071d6ca7.png   # Portrait image used in AboutSection
└── src/
    ├── App.tsx                  # Client router, route transitions, dynamic meta tags, layout shell
    ├── index.css                # Tailwind v4 import, theme variables, component styles, reduced-motion rules
    ├── main.tsx                 # React root entry point
    ├── content/
    │   └── siteContent.ts       # Site copy, project data, links, form settings, and feature flags
    ├── hooks/
    │   ├── useRevealOnce.ts     # Scroll reveal hook using IntersectionObserver and scroll fallback
    │   └── useTheme.ts          # Dark/light theme state, localStorage persistence, and theme-color sync
    ├── lib/
    │   ├── routes.ts            # URL matcher for /, /projects/:slug, /preview-image, and not-found
    │   └── scroll.ts            # Smooth/instant scroll helpers and prefersReducedMotion() check
    ├── pages/
    │   ├── HomePage.tsx         # Composes Hero, Projects, About, and Contact sections
    │   ├── ProjectPage.tsx      # Case study template with facts, cover, sections, and next-project card
    │   ├── NotFoundPage.tsx     # 404 screen for unknown routes or hidden placeholder projects
    │   └── PreviewImagePage.tsx # Fixed 1200x630 dark card used to capture a social preview PNG
    └── components/
        ├── AboutSection.tsx     # Portrait, story paragraphs, skills chips, tools chips, blue background glow
        ├── Button.tsx           # Shared button/link wrapper with press and ripple effects
        ├── ContactDialog.tsx    # Native <dialog> popup wrapping ContactForm for non-home pages
        ├── ContactForm.tsx      # Validated form with honeypot, limits, mailto fallback, and fetch POST
        ├── ContactSection.tsx   # Home Contact section with glass card and NebulaBackground
        ├── CustomPointer.tsx    # Dot + trailing ring pointer for fine-pointer/hover devices
        ├── Footer.tsx           # Copyright and live San Diego time using Intl.DateTimeFormat
        ├── Header.tsx           # Fixed header with wordmark, pill nav, theme toggle, CTA, mobile toggle
        ├── HeroSection.tsx      # Full-height hero with glow orb, ParticleField, headline, and CTA
        ├── MobileMenu.tsx       # Full-screen mobile nav dialog with focus trap and scroll lock
        ├── NebulaBackground.tsx # WebGL smoky nebula canvas with theme shading and CSS fallback
        ├── PageWipe.tsx         # Full-screen sliding gradient wipe for route changes
        ├── ParticleField.tsx    # 2D canvas tilted particle galaxy with mouse push and click bursts
        ├── ProjectIllustration.tsx # Four inline SVG mockups used when a project has no image
        ├── ProjectsSection.tsx  # Two-column Selected projects grid (centers a solo final card)
        ├── ThemeToggle.tsx      # Accessible role="switch" sun/moon theme toggle
        └── Wordmark.tsx         # Stacked "oscar corral" wordmark link with crimson square
```

## How to Edit Content

Most content lives in `src/content/siteContent.ts`:

- **Site metadata and URLs**: `SITE_URL`, `SITE_TITLE`, `SITE_DESCRIPTION`, `LINKEDIN_URL`. Note that initial tags in `index.html` must also be updated to match `SITE_TITLE` and `SITE_DESCRIPTION`.
- **Portrait**: `PORTRAIT_IMAGE` and `PORTRAIT_ALT`. Place image files in `public/` and reference them from `/` (for example, `'/assets/aistudio/Portrait_001_071d6ca7.png'`).
- **Contact email and form backend**: `CONTACT_EMAIL` and `FORM_ENDPOINT`.
- **Visibility toggles**: `HIDE_PLACEHOLDER_PROJECTS` (hides items with `isPlaceholder: true` from the home grid, next-project links, sitemap, and routes them to 404) and `SHOW_PROJECT_FACTS` (shows or hides the facts row on case study pages).
- **Page text**: `SITE_CONTENT` holds copy for `skipToContent`, `wordmark`, `navigation`, `themeToggle`, `hero`, `projectsSection`, `aboutSection`, `contactForm`, `caseStudy`, `notFound`, and `externalLinkHint`.
- **Footer text**: Edited directly in `src/components/Footer.tsx` (`© {clock.year} Oscar Corral. All rights reserved.` and `San Diego, CA •`), not in `siteContent.ts`.
- **Colors and theme tokens**: Edit CSS custom properties under `[data-theme="dark"]` and `[data-theme="light"]` in `src/index.css`. If you change `--color-bg`, also update `THEME_COLORS` in `src/hooks/useTheme.ts` and the boot script / `<meta name="theme-color">` in `index.html`.
- **Fonts**: Google Fonts `Sora` weights `400`, `500`, and `600` are loaded in `index.html`. Font family rules are in `src/index.css` (`html` and `.project-illustration-svg`).

### Editing Projects and Case Studies

Each entry in `PROJECTS` in `src/content/siteContent.ts` follows the `ProjectItem` interface:

- Card fields: `slug`, `title`, `summary`, `glowColor`, `illustration` (`1 | 2 | 3 | 4`), optional `image`, optional `imageAlt`, and `isPlaceholder`.
- Case study fields under `caseStudy`: `summary`, `facts`, optional `coverImage`, optional `coverImageAlt`, `overview`, `problem` (`paragraphs`, `keyQuestion`), `process` (`intro`, `steps`, `image`), `solution` (`intro`, `images` tuple of 3 frames), and `results` (`intro`, `items`).

### Adding a New Project

1. Open `src/content/siteContent.ts`.
2. Add a new object to the `PROJECTS` array with a unique `slug` (used for `/projects/<slug>`).
3. Choose an `illustration` value from `1`, `2`, `3`, or `4`, or provide `image` and `imageAlt` (and `caseStudy.coverImage` / `coverImageAlt`) using files placed in `public/`.
4. Set `isPlaceholder: false` when the case study is ready to show even if `HIDE_PLACEHOLDER_PROJECTS` is set to `true`.
5. Keep `slug` before `isPlaceholder` in the object so the sitemap regex in `vite.config.ts` matches it cleanly.

## How the Main Parts Work

### Particle Galaxy

`src/components/ParticleField.tsx` draws a tilted 2D canvas galaxy made of a dense core and five concentric rings. Mouse movement pushes nearby dots outward, and clicking empty space triggers a spring-back blast plus an orbiting glow orb that fades over 4–6 seconds. The animation pauses when the canvas is off screen, the tab is hidden, or reduced motion is enabled, and cleans up all listeners and orbs on unmount. Safe settings to adjust in `startParticleField`: `COLORS`, `RINGS` (radius, thickness, count), `LIT`, `POWER`, `TILT`, `TURN`, and mobile opacity (`--particle-opacity-mobile` in `src/index.css`).

### Nebula

`src/components/NebulaBackground.tsx` renders a WebGL fragment shader behind the Contact form card inside a vertically masked horizontal band (352px tall below 1024px, 680px tall at 1024px and up). It renders at half resolution (capped at 1000px) and targets roughly 30 frames per second, switching to a still CSS gradient fallback (`.nebula-fallback` in `src/index.css`) if WebGL fails to initialize. The loop pauses when off screen, when the tab is hidden, or when reduced motion is enabled, and deletes WebGL resources on unmount. Safe settings to adjust in `startNebula`: `SPEED`, `DENSITY`, `GLOW`, and the `THEMES` color/opacity values (`a`, `b`, `alpha`, `light`, `lean`, `shade`).

### Theme Switch

`src/hooks/useTheme.ts` manages `'dark' | 'light'` state, syncs `data-theme`, `.dark`/`.light` classes, and `<meta name="theme-color">`, and stores the choice under `localStorage` key `'oscar-corral-theme'`. An inline script in `index.html` reads that same key before React mounts so the page does not flash the wrong theme on load. `src/components/ThemeToggle.tsx` renders the switch with `role="switch"` and `aria-checked`. Safe settings to adjust: `THEME_COLORS` in `src/hooks/useTheme.ts`, matching hex values in `index.html`, and the CSS variable palettes in `src/index.css`.

### Page Navigation and Transitions

`src/lib/routes.ts` parses `window.location.pathname` into `home`, `case-study`, `preview-image`, or `not-found`. `src/App.tsx` manages history navigation with `pushState`/`replaceState`/`popstate`, stores `window.scrollY` in history state when opening a case study so Back restores the previous scroll spot, and lazy-loads `ProjectPage`, `NotFoundPage`, and `PreviewImagePage`. When navigating between home and a case study, `src/components/PageWipe.tsx` slides a full-screen gradient panel across the viewport, commits the route and scroll while covered, then slides off screen. Safe settings to adjust in `src/components/PageWipe.tsx`: `WIPE_DURATION_MS`, `WIPE_EASING`, and `MIN_COVER_HOLD_MS`.

### Contact Form

`src/components/ContactForm.tsx` validates non-empty name and message plus a basic email pattern (`EMAIL_PATTERN`), enforces character limits (`50` / `50` / `450` from `SITE_CONTENT.contactForm.limits`), prevents duplicate submits while sending, and silently ignores submissions where the hidden `website` honeypot field is filled. **What happens on submit right now**: because `FORM_ENDPOINT` in `src/content/siteContent.ts` is `''`, no message is sent over the network or delivered to a server. Instead, the form constructs a `mailto:` link addressed to `CONTACT_EMAIL` (`hello@example.com`), programmatically clicks it to open the visitor's email app, and shows a fallback message with the email link. If you later set `FORM_ENDPOINT` to a real HTTP endpoint, the form sends a `POST` request with JSON `{ name, email, message }`, clears the fields only on `response.ok`, and preserves typed values with an error message on failure.

## Accessibility and Performance

- **Reduced motion**: `prefers-reduced-motion: reduce` disables smooth scrolling, reveal fade-ins, hero load animations, glowing orb drift, particle movement/blasts/orbs, nebula animation, pointer trailing/pulsing, button press/ripple animations, and page wipes while keeping content visible and usable.
- **Keyboard and screen readers**: Includes a focusable `.skip-to-content` link, semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, visible `:focus-visible` outlines, 44px hit areas (`::before` on desktop nav links and the case study back link), focus trapping with Escape closing and return-focus in `MobileMenu` and `ContactDialog`, `inert` applied to `<main>` and `<footer>` while the mobile menu is open, `aria-hidden="true"` on decorative graphics/canvas/wipe/pointer layers, `role="status"`/`aria-live="polite"` for form limit and submit status messages (not for footer clock ticks), and screen-reader hints for external links and project card titles.
- **Mobile usability**: Form fields use `16px` font size to avoid iOS zoom; `ContactDialog` uses `100dvh` and tracks `window.visualViewport` resize events so fields stay reachable when the on-screen keyboard opens.
- **Performance**: `ProjectPage`, `NotFoundPage`, and `PreviewImagePage` are code-split with `React.lazy`. Below-the-fold images use `loading="lazy"` and `decoding="async"` with explicit `width` and `height`. `Sora` is preloaded with `display=swap` and limited to weights `400;500;600`. Both `ParticleField` and `NebulaBackground` pause via `IntersectionObserver` and `visibilitychange` when off screen or when the tab is hidden; `ParticleField` caps device pixel ratio at `2` and halves particle count below `1024px`, while `NebulaBackground` renders at half resolution (max `1000px`) at ~30fps.

## Before Launch

- [ ] `src/content/siteContent.ts`: Set `SITE_URL` to your live domain (currently `''`). Without it, canonical tags, `og:url`, `og:image`, `twitter:image`, and `dist/sitemap.xml` are not generated.
- [ ] `src/content/siteContent.ts`: Replace `CONTACT_EMAIL` placeholder (`'hello@example.com'`).
- [ ] `src/content/siteContent.ts`: Set `FORM_ENDPOINT` (currently `''`) if you want submissions sent through a form backend instead of opening the visitor's email app.
- [ ] `public/og-image.png`: Missing. Open `/preview-image` in a browser, capture the 1200×630 card, and save it to `public/og-image.png` so `vite.config.ts` adds `og:image` and `twitter:image` tags when `SITE_URL` is set.
- [ ] `src/content/siteContent.ts`: Replace or hide the four unfinished placeholder projects (`isPlaceholder: true` with sample copy, empty image `src` fields, and `00%` result items): `unified-design-system`, `mobile-banking-app`, `delivery-dashboard`, and `ai-writing-assistant`. Set `HIDE_PLACEHOLDER_PROJECTS = true` to hide unfinished ones without deleting them.
- [ ] `metadata.json`: Update the draft description (`"Portfolio v2: started before final checks before publishing attempt. "`) and review whether `"MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"` is still intended.
- [ ] `.env.example`: Remove or document `GEMINI_API_KEY` and `APP_URL` if unused.
- [ ] `package.json`: Review the unused dev dependencies (`autoprefixer`, `esbuild`, `tsx`) and the `"clean"` script reference to `server.js`.

## Deployment

- **Build command**: `npm run build`
- **Output folder**: `dist`
- **Client-side routing**: Because routes like `/projects/<slug>` and `/preview-image` are handled in the browser, the host must rewrite unknown paths without file extensions to `/index.html`.
- **Included host config**: `vercel.json` is configured for Vercel with a rewrite from `/((?!.*\..*).*)` to `/index.html`.
- **Optional SEO build output**: When `SITE_URL` is non-empty in `src/content/siteContent.ts`, the `site-url-seo-and-sitemap` plugin in `vite.config.ts` injects canonical and `og:url` tags into `dist/index.html`, adds `og:image` and `twitter:image` tags if `public/og-image.png` exists, and generates `dist/sitemap.xml` (excluding placeholder projects when `HIDE_PLACEHOLDER_PROJECTS` is `true`).
