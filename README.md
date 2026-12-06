# LibreOutbox website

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

## Contributing

Contributions are welcome: read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md), which
holds the conventions, the performance and SEO rules, the brand and the voice. We follow the
[Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately as described in
[SECURITY.md](SECURITY.md); for help, see [SUPPORT.md](SUPPORT.md).

## Deployment

The site is deployed as static files on Cloudflare Pages:

| Setting                | Value                                       |
| ---------------------- | ------------------------------------------- |
| Build command          | `npm run build`                             |
| Build output directory | `dist`                                      |
| Node.js version        | `26.13.1` (`NODE_VERSION` or `.nvmrc`)      |
| Custom domains         | `libreoutbox.com` and `www.libreoutbox.com` |

- `public/_headers` sets the security headers (CSP, HSTS and others) and the cache rules, and keeps
  the `*.pages.dev` addresses out of search engines. `404.html` is served for unknown paths.
- The redirect from `www.libreoutbox.com` to `libreoutbox.com` is not part of the site: set it up in
  Cloudflare as a redirect rule (301, keeping the path and query string).
- Keep Cloudflare features that inject scripts or rewrite HTML turned off for this site (Email
  Address Obfuscation, Rocket Loader, Web Analytics auto-injection): the CSP blocks them, and the
  footer's `mailto:` link breaks with email obfuscation.

## Licences

- The website, including its code and its content (text and images other than the logo), is licensed
  under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only), like LibreOutbox itself.
- The LibreOutbox name and logo are trademarks and are not covered by the licence. See
  [TRADEMARKS.md](TRADEMARKS.md).
- The bundled Manrope font is licensed under the SIL Open Font License 1.1
  ([public/licenses/manrope-OFL.txt](public/licenses/manrope-OFL.txt)).
