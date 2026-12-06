// The public origin of the site, read by astro.config.mjs (`site`) and src/config/site.ts. It defaults
// to the official website; set SITE_URL only to build for another origin, such as a preview.
export const siteUrl = (process.env.SITE_URL ?? "https://libreoutbox.com").replace(/\/+$/, "");
