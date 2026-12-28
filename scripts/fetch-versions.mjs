// Writes dist/versions.json: the latest published release of each LibreOutbox component, which
// self-hosted servers read to tell their owners and admins about updates. Reads the public GitHub
// Releases API without a token. `npm run deploy` runs it after the build; other builds do not, so
// they need no network. Any unexpected answer fails the deploy, and the published file stays as it was.
//
// `minimumSecure` comes from src/config/minimum-secure-versions.json: older versions are asked to
// update even when the fix was a patch release. It is left out while it is null.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const OUTPUT = join(ROOT, "dist", "versions.json");
const TIMEOUT_MS = 15_000;
const VERSION = /^\d+\.\d+\.\d+$/;

const repositories = {
  server: "libreoutbox",
  dashboard: "libreoutbox-web",
  renderer: "libreoutbox-renderer",
};

function compareVersions(left, right) {
  const a = left.split(".").map(Number);
  const b = right.split(".").map(Number);

  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

async function latestRelease(repository) {
  const response = await fetch(
    `https://api.github.com/repos/LibreOutbox/${repository}/releases/latest`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "libreoutbox-website",
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    },
  );

  if (!response.ok) {
    throw new Error(`${repository}: GitHub answered ${response.status}`);
  }

  const { tag_name: tag } = await response.json();
  const latest = typeof tag === "string" ? tag.replace(/^v/, "") : "";

  if (!VERSION.test(latest)) {
    throw new Error(`${repository}: unexpected release tag ${JSON.stringify(tag)}`);
  }

  return {
    latest,
    releaseUrl: `https://github.com/LibreOutbox/${repository}/releases/tag/v${latest}`,
  };
}

const minimumSecureVersions = JSON.parse(
  await readFile(join(ROOT, "src", "config", "minimum-secure-versions.json"), "utf8"),
);

const components = Object.fromEntries(
  await Promise.all(
    Object.entries(repositories).map(async ([component, repository]) => {
      const release = await latestRelease(repository);
      const minimumSecure = minimumSecureVersions[component] ?? null;

      if (minimumSecure === null) {
        return [component, release];
      }

      if (!VERSION.test(minimumSecure) || compareVersions(minimumSecure, release.latest) > 0) {
        throw new Error(
          `${component}: minimum secure version ${JSON.stringify(minimumSecure)} must be a released version, at most ${release.latest}`,
        );
      }

      return [component, { ...release, minimumSecure }];
    }),
  ),
);

await writeFile(OUTPUT, `${JSON.stringify({ components }, null, 2)}\n`);

console.log("Versions announced in versions.json:");

for (const [component, { latest, minimumSecure }] of Object.entries(components)) {
  console.log(`  ${component} ${latest}${minimumSecure ? ` (secure from ${minimumSecure})` : ""}`);
}
