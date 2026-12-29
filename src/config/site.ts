/**
 * Site-wide constants: the one place for the name, the copy reused across pages and every external
 * link. Components read from here; never hardcode these values in a component or page.
 */
import { siteUrl } from "./site-url.mjs";

export { siteUrl };

export const site = {
  name: "LibreOutbox",
  /** The default meta description, also used by the web manifest and structured data. */
  description:
    "LibreOutbox is a free and open-source email delivery platform you can self-host: transactional and marketing email, templates, sequences, tracking and an API.",
  /** The pitch under the wordmark on the home page and on the Open Graph image. */
  tagline: "A fully-featured, free and open-source email delivery platform that you can self-host.",
  /** The language of every page. */
  locale: "en",
  /** The same language as an Open Graph locale (language_TERRITORY). */
  ogLocale: "en_US",
  /** The default Open Graph image (1200×630), in public/. */
  ogImage: {
    path: "/og/libreoutbox.png",
    alt: "The LibreOutbox mascot, an envelope, next to the LibreOutbox wordmark.",
  },
} as const;

/** The public URL of the documentation site. */
export const docsUrl = "https://docs.libreoutbox.com";

/** The GitHub organisation. */
const github = "https://github.com/LibreOutbox";

/**
 * External links. An empty string hides the link everywhere it is used, so a fork can drop a
 * community channel by editing one line.
 */
export const links = {
  docs: docsUrl,
  introduction: `${docsUrl}/introduction/`,
  quickstart: `${docsUrl}/quickstart/`,
  github,
  /** The server repository, where visitors can star the project (an organisation cannot be starred). */
  repository: `${github}/libreoutbox`,
  /** The licence of the LibreOutbox server, linked from the footer. */
  licence: `${github}/libreoutbox/blob/main/LICENSE`,
  discord: "https://discord.gg/GAKrpYvFgD",
  security: "mailto:security@libreoutbox.com",
} as const;

export type LinkKey = keyof typeof links;

/** The URL of a link, or `undefined` when it is hidden (empty). */
export function linkTo(key: LinkKey): string | undefined {
  const url = links[key].trim();

  return url === "" ? undefined : url;
}

/** An absolute URL on this site, for canonical links, Open Graph tags and structured data. */
export function absoluteUrl(path: string): string {
  return new URL(path, `${siteUrl}/`).toString();
}
