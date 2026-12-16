# LibreOutbox website

[![CI](https://github.com/LibreOutbox/libreoutbox-website/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/LibreOutbox/libreoutbox-website/actions/workflows/ci.yml)
[![CodeQL](https://github.com/LibreOutbox/libreoutbox-website/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/LibreOutbox/libreoutbox-website/actions/workflows/codeql.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/LibreOutbox/libreoutbox-website/badge)](https://scorecard.dev/viewer/?uri=github.com/LibreOutbox/libreoutbox-website)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue)](LICENSE)
[![Built with Astro](https://img.shields.io/badge/built%20with-Astro-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![Discord](https://img.shields.io/badge/chat-Discord-5865F2?logo=discord&logoColor=white)](https://discord.gg/GAKrpYvFgD)

The website of LibreOutbox, the free and open-source email delivery platform you can self-host,
served at <https://libreoutbox.com>. It introduces the project and leads to the
[documentation](https://docs.libreoutbox.com), the code on [GitHub](https://github.com/LibreOutbox)
and the community on [Discord](https://discord.gg/GAKrpYvFgD).

It is a static site built with [Astro](https://astro.build) and Tailwind CSS.

## Local development

You need Node.js 26 (see `.nvmrc`) and npm 11.10 or later.

```sh
npm ci            # install the pinned dependencies
npm run dev       # start the dev server on http://localhost:4321
npm run build     # build the static site into dist/
npm run preview   # serve dist/ on http://localhost:4321
npm run check     # the full quality gate: format, lint, astro check, build, link and header checks
```

The site URL defaults to `https://libreoutbox.com`. To build for another origin, such as a preview,
set `SITE_URL` (`SITE_URL=https://preview.example.org npm run build`). The GitHub, Discord and docs
links are set in `src/config/site.ts`.

Analytics is off by default. To build with [Umami](https://umami.is) page-view analytics, set both
`UMAMI_URL` (the base URL of the Umami proxy, which serves the tracker script and receives page
views at `<UMAMI_URL>/api/send`) and `UMAMI_WEBSITE_ID`, in the environment or in
`.env.production` (see `.env.example`; git ignores `.env*` files), which `npm run build` reads and
`npm run deploy` copies into the build. See "Analytics" in [AGENTS.md](AGENTS.md).

## Contributing

Contributions are welcome: read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md), which
holds the conventions, the performance and SEO rules, the brand and the voice. We follow the
[Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately as described in
[SECURITY.md](SECURITY.md); for help, see [SUPPORT.md](SUPPORT.md).

## Licences

- The website, including its code and its content (text and images other than the logo), is licensed
  under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only), like LibreOutbox itself.
- The LibreOutbox name and logo are trademarks and are not covered by the licence. See
  [TRADEMARKS.md](TRADEMARKS.md).
- The bundled Manrope font is licensed under the SIL Open Font License 1.1
  ([public/licenses/manrope-OFL.txt](public/licenses/manrope-OFL.txt)).
