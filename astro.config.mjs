// @ts-check
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { readFile, writeFile } from "node:fs/promises";

import { analytics } from "./src/config/analytics.mjs";
import { siteUrl } from "./src/config/site-url.mjs";

/**
 * When analytics is configured, allows the browser to load the tracker from its origin and send page
 * views to it: adds the origin to script-src and connect-src in dist/_headers. Without analytics the
 * CSP stays as public/_headers has it. `npm run check:headers` verifies the result.
 *
 * @returns {import("astro").AstroIntegration}
 */
function analyticsCsp() {
  return {
    name: "analytics-csp",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        if (!analytics) {
          logger.info("analytics is off");
          return;
        }

        const file = new URL("_headers", dir);
        const headers = await readFile(file, "utf8");
        const policy = /^(\s*Content-Security-Policy:)(.*)$/m;
        const match = policy.exec(headers);

        if (!match?.[2]) {
          throw new Error("analytics-csp: no Content-Security-Policy in _headers");
        }

        const directives = match[2].split(";");

        for (const name of ["script-src", "connect-src"]) {
          const index = directives.findIndex(
            (directive) => directive.trim().split(/\s+/)[0] === name,
          );

          if (index === -1) {
            throw new Error(`analytics-csp: no ${name} in the Content-Security-Policy`);
          }

          directives[index] = `${directives[index] ?? ""} ${analytics.origin}`;
        }

        const updated = headers.replace(
          policy,
          (_, header) => `${String(header)}${directives.join(";")}`,
        );

        await writeFile(file, updated);
        logger.info(`allowed ${analytics.origin} in script-src and connect-src`);
      },
    },
  };
}

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: siteUrl,
  output: "static",
  outDir: "dist",
  trailingSlash: "ignore",
  build: {
    // Stylesheets are separate files so the CSP can stay `style-src 'self'` without hashes.
    inlineStylesheets: "never",
  },
  server: { port: 4321 },
  devToolbar: { enabled: false },
  integrations: [
    mdx(),
    sitemap({
      // The 404 page is not indexable.
      filter: (page) => !/\/404\/?$/.test(page),
    }),
    analyticsCsp(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
