# LibreOutbox Website: agent and contributor rules

`libreoutbox-website` is the marketing website of LibreOutbox, the free and open-source email delivery
platform you can self-host (AGPL-3.0). It is served at <https://libreoutbox.com>. The site tells people
what LibreOutbox is and sends them on: to the documentation at <https://docs.libreoutbox.com> (a
separate repository, `libreoutbox-docs`), to the code on GitHub and to the community on Discord.

It is a fully static [Astro](https://astro.build) site (`output: "static"`, no adapter, no server).
Keep it a standalone project: no code, dependencies or configuration shared with the server, the web UI
or the docs. Today it is one screen; it is structured so that pages such as features, self-hosting, a
hosted offering, a blog and a changelog can be added without rework.

Astro changes quickly and may differ from your training data. Read the docs for the task at hand before
you change the site: <https://docs.astro.build/llms.txt> lists every page. The installed version is
pinned in `package.json`; when the two disagree, the installed version wins.

## Commands

The project needs Node.js 26 (see `.nvmrc`; `engine-strict` refuses other versions) and npm 11.10+.

```sh
npm ci                  # install exactly what package-lock.json pins
npm run dev             # dev server with hot reload on http://localhost:4321
npm run build           # static site in dist/
npm run preview         # serve dist/ on http://localhost:4321
npm run check           # the full quality gate (see below)
npm run format          # Prettier write
npm run lint:fix        # ESLint autofix
npm run deploy          # maintainers: build origin/main and deploy it (see Deployment)
```

Never use port 3000 (the docs dev server uses it). Stop dev and preview servers when you are done.

## Project layout

```text
astro.config.mjs              Site URL, static output, integrations (MDX, sitemap), Tailwind's Vite plugin
src/config/site.ts            Name, description, tagline, site URL, docs URL, community links: the one
                              place for every URL and string reused across pages
src/config/analytics.mjs      Optional Umami analytics, read from the build environment (see Analytics)
src/config/minimum-secure-versions.json  Oldest version of each component without a known security
                              issue (see Release versions)
src/content.config.ts         Content collections (blog, changelog); empty until the first entry
src/content/                  Collection entries as Markdown or MDX, one folder per collection
src/layouts/BaseLayout.astro  The HTML document: <head> metadata, theme script, header, main, footer
src/components/               One component per file: header, footer, hero, theme toggle, SEO head,
                              JSON-LD, icons
src/pages/                    Routes: index, 404, robots.txt, llms.txt. A new page is a new file here
src/styles/global.css         Tailwind, the design tokens (light and dark), @font-face, keyframes
src/scripts/theme.js          The theme script, inlined in <head> and hashed in the CSP
src/assets/                   Images processed by astro:assets (the mascot)
src/fonts/                    Self-hosted, subset WOFF2 fonts
public/                       Copied as-is: _headers, favicons, web manifest, Open Graph image, licences
scripts/                      Post-build checks (links, headers), versions.json, deployment and the
                              Open Graph image source
```

## Astro conventions

- **Components.** Plain `.astro` components, one per file, named in PascalCase. Props are typed with an
  exported `interface Props`. Prefer composition (slots) over boolean props. No UI framework (React,
  Vue, Svelte) unless a feature truly needs client state; that decision is made in a pull request.
- **Layouts.** Every page renders inside `BaseLayout`, passing `title` and `description` (both
  required) and, when it has one, `image`. A page never writes its own `<head>` tags.
- **Pages.** Thin files that compose components. Strings and URLs that appear in more than one place
  live in `src/config/site.ts`.
- **Content collections.** Blog posts and changelog entries go in `src/content/<collection>/` and are
  validated by the schemas in `src/content.config.ts` (title, description, date, draft). Add the
  listing and detail routes with the first entry, not before.
- **Islands only when needed.** The site ships zero JavaScript by default. The only scripts are the
  theme script (see "Light and dark mode") and, when it is configured, the analytics tracker (see
  "Analytics"). An interactive island (`client:*`) needs a reason in the pull request and must not
  load on pages that do not use it. Prefer HTML and CSS (`<details>`, `:target`, `@media`) to
  JavaScript.
- **Styles.** Tailwind CSS 4 through `@tailwindcss/vite`. Use the design tokens (`bg-background`,
  `text-muted-foreground`, `border-border`, `text-primary`) and never raw colours. Component-specific
  CSS that Tailwind cannot express goes in `global.css` with a comment naming the component.
  Stylesheets are emitted as files (`build.inlineStylesheets: "never"`), never inline.
- **TypeScript** is strict (`astro/tsconfigs/strictest`). No `any`, no non-null assertions, no
  `@ts-ignore`.

## Performance budgets

- **Zero JavaScript by default.** Apart from the hashed theme script (about 1 kB), the Cloudflare
  Web Analytics beacon that Cloudflare Pages injects in production (see "Vendor neutrality and
  privacy") and, when analytics is configured, the deferred Umami tracker that the analytics server
  serves (about 10 kB, 4 kB compressed), a page ships no JavaScript. `npm run check` fails on any other inline script,
  and a new external script needs a reason in the pull request.
- **Images** go through `astro:assets` (`<Image>`/`<Picture>`) from `src/assets/`, with explicit
  `width` and `height` so nothing shifts. Only files that must keep a fixed URL (favicons, manifest
  icons, the Open Graph image) live in `public/`.
- **Fonts** are self-hosted, subset WOFF2 files with `font-display: swap`, preloaded only when they
  are above the fold. Today only Manrope Bold (latin, 14 kB) is bundled, for the wordmark; body text
  uses the system font stack. Never load fonts from a third-party CDN.
- **CSS** stays small: one stylesheet per page, no unused libraries.
- **Targets:** Lighthouse 100 for Performance, Accessibility, Best Practices and SEO on mobile and
  desktop, no layout shift, and a home page under 100 kB transferred.

## SEO

- Every page has a unique `title` (at most about 60 characters) and `description` (about 120–160
  characters), passed to `BaseLayout`.
- Canonical URLs come from `site` in `astro.config.mjs` (`Astro.site`) and end with a trailing slash,
  as the static host serves them. Never hardcode the origin anywhere else; use `src/config/site.ts`.
- Every page has Open Graph and Twitter (`summary_large_image`) tags with an absolute 1200×630 image
  and its `alt`. The default is `public/og/libreoutbox.png`; regenerate it from
  `scripts/og-image.html` (open it at 1200×630 in a headless browser and take a screenshot) when the
  brand changes.
- JSON-LD through `src/components/JsonLd.astro`: `Organization` and `WebSite` site-wide, plus
  `SoftwareApplication` on the home page. Add `BlogPosting` or `TechArticle` with the first post. Data
  comes from `site.ts`, never from user input, and is escaped so it cannot close the script tag.
- `@astrojs/sitemap` writes `sitemap-index.xml`; `src/pages/robots.txt.ts` points to it. Pages that
  should not be indexed (404) set `noindex` and are filtered out of the sitemap.
- `llms.txt` is short and points to the docs' `llms.txt` and `llms-full.txt`.
- One `<h1>` per page, then `h2`/`h3` in order. Every meaningful image has alt text; decorative images
  have `alt=""`.

## Accessibility

- WCAG 2.2 AA. Text contrast at least 4.5:1 (3:1 for large text and UI boundaries) in both themes.
- Landmarks: one `header`, `main` and `footer` per page; a "Skip to content" link first; navigation
  regions have an `aria-label`.
- Every interactive element is reachable and usable by keyboard and has a visible focus ring
  (`focus-visible`). Icon-only links and buttons have an accessible name.
- Links that open a new tab say so to screen readers, or do not open a new tab. External links use
  `rel="noopener noreferrer"` when they do.
- Respect `prefers-reduced-motion`: animations (the mascot's float) run only under
  `no-preference`.
- Targets are at least 24×24 CSS pixels; prefer 44×44 for primary actions.
- The page is usable at 320 px wide and at 200 % zoom without horizontal scrolling.

## Light and dark mode

- The theme follows the system preference by default. The toggle stores an explicit choice in
  `localStorage` (`theme`) and sets `data-theme` on `<html>`.
- The theme script (`src/scripts/theme.js`) is inlined in `<head>` before any stylesheet so there is
  no flash of the wrong theme, and its SHA-256 hash is listed in the CSP in `public/_headers`. When
  you change the script, update the hash: `npm run check:headers` prints the expected value.
- Tokens are defined in `global.css` for light, for dark under `prefers-color-scheme: dark` (when no
  choice is stored) and for `[data-theme="dark"]`. Without JavaScript the system preference still
  applies and the toggle is hidden. Do not use Tailwind's `dark:` variant; use tokens.
- `theme-color` meta tags match the page backgrounds: `#f5f5f5` light, `#0b0c0f` dark.

## Brand

- **Mascot logo.** The envelope mascot (`src/assets/brand/mascot.svg`, also `public/favicon.svg`) is
  used as is: do not recolour, crop, stretch or redraw it. Decorative uses have `alt=""`; standalone
  uses carry the name "LibreOutbox".
- **Wordmark.** "LibreOutbox" in Manrope Bold (700), tight tracking, one word with a capital L and O.
  Never set the name in another typeface as a logo.
- **Colours** are shared with the docs: neutral surfaces (background `#f5f5f5` light and `#0b0c0f`
  dark) and one restrained indigo accent from the mascot, `hsl(226 70% 50%)` light and
  `hsl(226 90% 74%)` dark, for primary actions, focus rings and the hero glow. Surfaces stay neutral.
- The name and the logo are trademarks (see `TRADEMARKS.md`).

## Voice and copy

The site speaks like the docs: a person explaining LibreOutbox to a colleague.

- Human, concise and concrete. Short sentences, second person ("you"), present tense, active voice.
- No hype or clichés: no "seamless", "effortless", "blazing fast", "next-generation", "leverage",
  "robust", "supercharge", "game-changing", "in today's world". Persuade with specifics (what you
  control, what it costs you), not adjectives.
- Say each thing once; link to the docs for detail instead of repeating it.
- Sentence-case headings and button labels ("Get started").
- Use the docs' terminology (workspace, provider, contact, audience, template, sequence, campaign,
  web UI, REST API, MCP server). Check `libreoutbox-docs/AGENTS.md` when in doubt.
- Do not make claims the product cannot back up (benchmarks, compliance labels, customer logos).

## Security

- Security headers are set in `public/_headers` for Cloudflare Pages: a strict
  `Content-Security-Policy` (`default-src 'none'`, `script-src` only `'self'`, the hashes of the
  inline scripts and `https://static.cloudflareinsights.com`, `style-src 'self'`,
  `img-src 'self' data:`, `font-src 'self'`, `connect-src` only `'self'` and
  `https://cloudflareinsights.com`, `frame-ancestors 'none'`, `base-uri 'none'`,
  `form-action 'none'`; the build adds the analytics origin to `script-src` and `connect-src` when
  it is configured),
  `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` denying every feature,
  `X-Frame-Options: DENY` and `Cross-Origin-Opener-Policy: same-origin`.
- No inline scripts unless their hash is in the CSP, no inline styles or `style` attributes, no
  `set:html` with anything but trusted, escaped data. `npm run check:headers` verifies the built HTML
  against the CSP.
- Hashed assets in `/_astro/` are cached for a year (`immutable`); HTML is revalidated.
- A new external origin (script, style, image, font, form target) must be justified in the pull
  request and added to the CSP explicitly.

## Analytics

- The site can count page views with [Umami](https://umami.is), self-hosted by the project. It is
  off unless both `UMAMI_URL` (the base URL of the Umami proxy) and `UMAMI_WEBSITE_ID` are set
  when the site is built (`src/config/analytics.mjs`), so forks and local builds send nothing.
  Setting one without the other fails the build. Production values go in `.env.production`, which
  git ignores and `npm run deploy` copies into the build. Never commit their values.
- The Umami proxy serves the tracker at `UMAMI_URL`, and the tracker posts page views to
  `<UMAMI_URL>/api/send`. It sets no cookies, sends only from the site's own host name and keeps
  URL fragments. It also reports each page's Core Web Vitals (LCP, INP, CLS, FCP, TTFB) and time
  on page.
- The build adds the origin of `UMAMI_URL` to `script-src` and `connect-src` in
  `dist/_headers`; `public/_headers` stays without it. `npm run check:headers` verifies it.
- The analytics origin must expose only what the tracker needs: the script (`GET`) and the
  collection endpoint (`POST` and CORS preflight from the site's origins), with a small body size
  and per-client rate limits. Do not point `UMAMI_URL` at a server that exposes the rest of
  Umami.
- No custom events, user identification or session replays without a documented decision.

## Vendor neutrality and privacy

- No cookies, third-party trackers, analytics, tag managers, chat widgets, embeds, cookie banners or
  CDNs without an explicit, documented decision. The decisions so far are the optional,
  self-hosted Umami analytics (see "Analytics") and Cloudflare Web Analytics, which Cloudflare Pages
  injects into the production site: the CSP allows its beacon script
  (`https://static.cloudflareinsights.com`) and its collection endpoint
  (`https://cloudflareinsights.com`).
- Do not recommend hosting, cloud or email vendors in copy. Describe requirements generically, as the
  docs do. Cloudflare Pages is how this site is hosted, not something the site recommends.

## Community links

The GitHub, Discord, docs and security links live only in `src/config/site.ts` (`links`). Components
read them from there; an empty value hides the link everywhere. Never hardcode these URLs in a
component or page.

## Dependencies

- `.npmrc` enforces `ignore-scripts`, `engine-strict`, `save-exact` and `min-release-age=7` (only
  versions public for at least seven days). Do not weaken these. `package-lock.json` is committed.
- Pin exact versions. Keep the list short: before adding a dependency, check its maintenance (recent
  releases, open issues), licence (MIT, Apache-2.0, BSD or ISC; OFL for fonts) and weekly downloads,
  and prefer a built-in Astro feature or a few lines of code. Explain the reason in the pull request.
- Upgrade `astro` and the `@astrojs/*` integrations together and read the upgrade guide first.

## Quality gate

`npm run check` must pass before every commit. It runs, in order:

1. `format:check`: Prettier (with `prettier-plugin-astro` and `prettier-plugin-tailwindcss`).
2. `sync`: `astro sync` generates the types in `.astro/` (content collections, `astro:*` modules),
   which the typed lint rules need on a fresh clone.
3. `lint`: ESLint (`eslint-plugin-astro`, strict typed `typescript-eslint` rules).
4. `typecheck`: `astro check` (type-checks `.astro` and `.ts` files).
5. `build`: the static site in `dist/`.
6. `check:links`: `scripts/check-links.mjs` checks every internal link and anchor in `dist/`.
7. `check:headers`: `scripts/check-headers.mjs` checks that the required files exist and that every
   inline script is allowed by the CSP in `_headers`.

Before merging a visible change, also check the pages at 1440×900, 1280×720, 390×844 and 375×667 in both themes,
and run Lighthouse against `npm run preview`.

## Deployment and versioning

- A maintainer deploys by hand, when a change should go live, with `npm run deploy`
  (`scripts/deploy.sh`, which needs git and Docker): it builds the commit at `origin/main` (never the
  working tree) in the pinned Node.js container, runs `npm run check`, writes `versions.json` (see
  "Release versions"), and uploads `dist/` to Cloudflare Pages with a pinned Wrangler after a browser
  sign-in that is revoked at the end.
  Cloudflare does not build the site, CI holds no deployment credentials, and there are no preview
  deployments.
- The website is not versioned: no releases, tags or changelog, and `package.json` keeps
  `"version": "0.0.0"`. A merged pull request is the unit of change.
- Workflows follow the same rules as the other LibreOutbox repositories: actions pinned to full
  commit SHAs, `permissions: {}` at the top and the least each job needs, no persisted checkout
  credentials, `step-security/harden-runner` first in every job, and no secrets.

## Release versions

- `https://libreoutbox.com/versions.json` lists the latest release of the server, the dashboard and the
  renderer. Self-hosted servers read it to announce updates, so its shape is a public contract: add
  fields, never rename or remove them.
- `npm run deploy` generates it with `npm run fetch:versions` (`scripts/fetch-versions.mjs`) from the
  latest published GitHub releases and prints the versions before it asks to deploy. It is never
  committed, and other builds do not have it. When GitHub cannot be read, the deploy stops.
- A release is announced by the next deploy: deploy the website after releasing a component.
- After a security release, set the component's version in `src/config/minimum-secure-versions.json`
  before deploying. Installations older than it are asked to update even for a patch release.

## Licences

- The website, including its code and its content (copy and images other than the logo), is
  licensed under the GNU AGPL-3.0-only (`LICENSE`), like LibreOutbox itself. Contributions are
  accepted under the Contributor License Agreement (`legal/CLA.md`), shared by every LibreOutbox
  repository.
- The LibreOutbox name and logo are trademarks and are not covered by the licence (`TRADEMARKS.md`).
- Manrope: SIL Open Font License 1.1 (`public/licenses/manrope-OFL.txt`).

## Git commits

- Use Conventional Commits (`feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `build:`, `chore:`,
  `ci:`), one logical change per commit, and commit only when `npm run check` passes. Pull requests
  are squash-merged, so their titles follow the same convention.
- Do not add `Co-Authored-By` trailers or any other co-author or AI attribution lines.
- Commit messages, pull request descriptions and code comments are public. Describe what a change
  does and the rule it follows, not how the code could be attacked: do not explain potential attack
  vectors, exploit paths or weaknesses unless a maintainer explicitly asks for it. Naming a published
  advisory (a CVE or GHSA ID) is fine. Report suspected vulnerabilities privately, as the security
  policy describes.
