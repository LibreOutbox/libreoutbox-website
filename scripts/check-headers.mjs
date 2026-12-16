// Checks the static build in dist/ against public/_headers: the files every deploy needs exist, and
// every inline <script> of every page is allowed by the Content-Security-Policy (its SHA-256 hash is
// listed in script-src). JSON-LD blocks are data, not scripts, so they need no hash. Also fails on
// inline styles, which the CSP (`style-src 'self'`) blocks, and on an analytics script whose origin
// script-src or connect-src does not allow. Run it after `npm run build`.
import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";

const DIST = join(import.meta.dirname, "..", "dist");

const required = [
  "index.html",
  "404.html",
  "_headers",
  "robots.txt",
  "sitemap-index.xml",
  "llms.txt",
  "manifest.webmanifest",
  "favicon.ico",
  "favicon.svg",
  "apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "og/libreoutbox.png",
  "licenses/manrope-OFL.txt",
];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);

      return entry.isDirectory() ? walk(path) : [path];
    }),
  );

  return nested.flat();
}

async function exists(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

const problems = [];

for (const file of required) {
  if (!(await exists(join(DIST, file)))) {
    problems.push(`missing ${file}`);
  }
}

const headers = await readFile(join(DIST, "_headers"), "utf8");
const csp = headers.match(/Content-Security-Policy:\s*(.+)/)?.[1] ?? "";
const scriptSrc = csp.match(/script-src([^;]*)/)?.[1] ?? "";
const allowed = new Set(scriptSrc.match(/'sha256-[A-Za-z0-9+/=]+'/g) ?? []);
const sources = (directive) =>
  (csp.match(new RegExp(`${directive}([^;]*)`))?.[1] ?? "").trim().split(/\s+/);
const scriptSources = sources("script-src");
const connectSources = sources("connect-src");
const used = new Set();

if (csp === "") {
  problems.push("_headers: no Content-Security-Policy");
}

const pages = (await walk(DIST)).filter((file) => file.endsWith(".html"));
let inlineScripts = 0;

for (const file of pages) {
  const html = await readFile(file, "utf8");
  const page = relative(DIST, file);

  for (const match of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    const attributes = match[1] ?? "";
    const body = match[2] ?? "";

    // The analytics script loads from another origin and posts to data-host-url
    // (src/config/analytics.mjs).
    const src = attributes.match(/\ssrc="(https?:[^"]+)"/)?.[1];
    const hostUrl = attributes.match(/\sdata-host-url="([^"]+)"/)?.[1];

    if (src !== undefined && !scriptSources.includes(new URL(src).origin)) {
      problems.push(`${page}: script-src does not allow ${new URL(src).origin}`);
    }

    if (hostUrl !== undefined && !connectSources.includes(new URL(hostUrl).origin)) {
      problems.push(`${page}: connect-src does not allow ${new URL(hostUrl).origin}`);
    }

    if (/\bsrc=/.test(attributes) || /type="application\/ld\+json"/.test(attributes)) {
      continue;
    }

    inlineScripts += 1;

    const hash = `'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`;
    used.add(hash);

    if (!allowed.has(hash)) {
      problems.push(`${page}: inline script not allowed by the CSP; add ${hash} to script-src`);
    }
  }

  if (/<style[\s>]/.test(html) || /\sstyle="/.test(html)) {
    problems.push(`${page}: inline style, which the CSP blocks`);
  }
}

for (const hash of allowed) {
  if (!used.has(hash)) {
    problems.push(`_headers: ${hash} matches no inline script; remove it`);
  }
}

if (problems.length > 0) {
  console.error([...new Set(problems)].join("\n"));
  process.exit(1);
}

console.log(
  `Headers: ${required.length} required files present; ${inlineScripts} inline scripts in ${pages.length} pages match the CSP`,
);
