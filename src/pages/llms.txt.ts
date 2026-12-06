import type { APIRoute } from "astro";

import { docsUrl, linkTo, site } from "@/config/site";

/**
 * A short llms.txt (https://llmstxt.org/) that points language models to the documentation, which
 * publishes the full index and the complete text.
 */
export const GET: APIRoute = () => {
  const community = [
    linkTo("github") && `- [GitHub](${linkTo("github") ?? ""}): source code, issues and releases`,
    linkTo("discord") && `- [Discord](${linkTo("discord") ?? ""}): questions and discussion`,
  ].filter(Boolean);

  const body = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "This website introduces LibreOutbox. Everything you need to use, self-host or integrate it is in the documentation.",
    "",
    "## Documentation",
    "",
    `- [Documentation index](${docsUrl}/llms.txt): every page of the docs, with a short summary`,
    `- [Full documentation](${docsUrl}/llms-full.txt): the complete docs as one Markdown file`,
    ...(community.length > 0 ? ["", "## Community", "", ...community] : []),
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
