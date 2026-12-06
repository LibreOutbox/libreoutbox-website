// @ts-check
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { siteUrl } from "./src/config/site-url.mjs";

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
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
