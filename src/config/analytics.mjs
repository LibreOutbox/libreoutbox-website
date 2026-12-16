// Optional, cookieless page-view analytics with a self-hosted Umami server. Off unless both variables
// are set when the site is built, so a fork or a local build sends nothing:
//
//   UMAMI_URL         the base URL of the Umami proxy: it serves the tracker script, and the
//                     tracker posts page views to `<UMAMI_URL>/api/send`
//   UMAMI_WEBSITE_ID  the website's ID in Umami (a UUID)
//
// Set them for production builds in .env.production, which git ignores, or in the environment, which
// wins over the file. Vite's loadEnv reads them, as Astro itself does: only variables named UMAMI_*,
// without adding anything to process.env.
//
// Read by astro.config.mjs (which adds the origin to script-src and connect-src in dist/_headers)
// and by src/components/Analytics.astro.
import { loadEnv } from "vite";

import { siteUrl } from "./site-url.mjs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * @typedef {object} Analytics
 * @property {string} url The base URL of the Umami proxy, without a trailing slash: the tracker
 *   script's URL and the tracker's host URL.
 * @property {string} origin Its origin, for the CSP.
 * @property {string} websiteId The website's ID in Umami.
 * @property {string} domain The only host name the tracker sends from (the site's own).
 */

/** @returns {Analytics | undefined} */
function configured() {
  const env = loadEnv(process.env.NODE_ENV ?? "production", process.cwd(), "UMAMI_");
  const baseUrl = (env.UMAMI_URL ?? "").trim().replace(/\/+$/, "");
  const websiteId = (env.UMAMI_WEBSITE_ID ?? "").trim();

  if (baseUrl === "" && websiteId === "") {
    return undefined;
  }

  if (baseUrl === "" || websiteId === "") {
    throw new Error("Analytics: set both UMAMI_URL and UMAMI_WEBSITE_ID, or neither.");
  }

  const url = new URL(baseUrl);

  if (url.protocol !== "https:" && !LOCAL_HOSTS.has(url.hostname)) {
    throw new Error("Analytics: UMAMI_URL must use https.");
  }

  if (url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") {
    throw new Error("Analytics: UMAMI_URL must have no credentials, query or fragment.");
  }

  if (!UUID.test(websiteId)) {
    throw new Error("Analytics: UMAMI_WEBSITE_ID must be a UUID.");
  }

  return {
    url: baseUrl,
    origin: url.origin,
    websiteId,
    domain: new URL(siteUrl).hostname,
  };
}

export const analytics = configured();
