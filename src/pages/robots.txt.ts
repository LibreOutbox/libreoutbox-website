import type { APIRoute } from "astro";

import { absoluteUrl } from "@/config/site";

/** Everything may be crawled; the sitemap lists the indexable pages. */
export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl("/sitemap-index.xml")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
