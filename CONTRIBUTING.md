# Contributing to the LibreOutbox website

Thanks for helping! This is the website of [LibreOutbox](https://github.com/LibreOutbox/libreoutbox),
served at <https://libreoutbox.com>.

## Before you start

- For anything larger than a typo or a small fix, open an issue first, so we can agree on the change
  before you spend time on it.
- Product documentation lives in the
  [libreoutbox-docs](https://github.com/LibreOutbox/libreoutbox-docs) repository; the website links to
  it instead of repeating it.
- Security problems go to [SECURITY.md](SECURITY.md), never to public issues.
- We follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Contributor License Agreement

The website, including its code and its content, is licensed under the [GNU AGPL-3.0](LICENSE), like
LibreOutbox itself. Before your first pull request is merged, accept the
[Contributor License Agreement](legal/CLA.md) (companies: the [Corporate CLA](legal/CORPORATE-CLA.md)).
The [CLA Assistant](https://cla-assistant.io) bot comments on your first pull request; sign by clicking
its link and signing in with GitHub. It is the same agreement as in the other LibreOutbox repositories,
so if you have signed it there, you are already covered. The CLA is a licence grant (you keep your
copyright) with a promise that contributions stay open source. Do not submit text, images or code you
cannot license that way.

## Development

Requirements: Node.js 26 (see `.nvmrc`) with npm 11.10 or later.

```sh
npm ci
npm run dev       # http://localhost:4321
npm run check
```

`npm run check` runs Prettier, ESLint, `astro check`, the build, and the link and header checks on
the built site. CI runs the same command.

## Conventions

The rules for humans and coding agents are in [AGENTS.md](AGENTS.md): the structure, performance and
SEO budgets, accessibility, the brand and the voice of the copy. Changes to `public/_headers` (the
Content Security Policy and other security headers), to the workflows in `.github/` or new external
origins are security changes: explain them in the pull request.

## Commits and pull requests

- [Conventional Commits](https://www.conventionalcommits.org) for commits and pull request titles
  (we squash-merge): `feat: add the features page`, `fix(seo): …`, `docs: …`.
- CI must be green: the quality gate, CodeQL, dependency review, secret scanning, workflow linting,
  the pull request title check and the CLA Assistant check.
- Every merge to `main` is deployed to <https://libreoutbox.com>; there are no versioned releases.
