import type { APIRoute } from "astro";

import { getI18n } from "../i18n";
import { getFaq } from "../lib/faq";
import { LEGAL_PAGES, pagePath } from "../lib/routes";
import { ORGANIZATION, absoluteUrl } from "../lib/site";

/**
 * /llms.txt (https://llmstxt.org) — a plain-Markdown summary for language
 * models and AI answer engines: what Recrest is, the key facts, and where the
 * canonical pages are. Generated from the same copy as the site, so it can
 * never drift from what the pages say.
 */
export const GET: APIRoute = () => {
  const t = getI18n("en").t;
  const featureKeys = ["repos", "prs", "ci", "git", "activity", "keyboard"] as const;
  const legalNames = {
    imprint: t("legal.nav.imprint"),
    "privacy-policy": t("legal.nav.privacyPolicy"),
    accessibility: t("legal.nav.accessibility"),
  } as const;

  const lines = [
    "# Recrest",
    "",
    `> ${t("meta.home.description")}`,
    "",
    `Recrest is developed by ${ORGANIZATION.name} (${ORGANIZATION.url}) and published under the MIT license. Current version: ${__APP_VERSION__}.`,
    "",
    "## Key facts",
    "",
    "- Platforms: macOS 11+ (Apple Silicon, Intel), Windows 10/11 (x64, ARM64), Linux x64 (.deb, .rpm, AUR `recrest-bin`)",
    "- Git hosts: GitHub, GitLab, Bitbucket (pull/merge requests, diffs, inline comments, CI/pipelines, deployments)",
    "- Local-first: the app has no Recrest server, no telemetry and no analytics; tokens stay in the OS keychain",
    "- Built with Rust and Tauri: ~12 MB bundle, under 80 MB RAM idle",
    "- Price: free and open source (MIT)",
    "",
    "## Features",
    "",
    ...featureKeys.map(
      (key) => `- **${t(`features.items.${key}.title`)}**: ${t(`features.items.${key}.body`)}`,
    ),
    "",
    "## FAQ",
    "",
    ...getFaq("en").flatMap((item) => [`### ${item.q}`, "", item.a, ""]),
    "## Pages",
    "",
    `- [Home](${absoluteUrl(pagePath("home", "en"))}): product overview, features, privacy, FAQ`,
    `- [Download](${absoluteUrl(pagePath("download", "en"))}): installers per platform and first-run steps`,
    `- [Deutsch](${absoluteUrl(pagePath("home", "de"))}): German version of the site`,
    `- [Live demo](${absoluteUrl("/demo/")}): the real app with seeded sample data, in the browser`,
    ...LEGAL_PAGES.map((page) => `- [${legalNames[page]}](${absoluteUrl(pagePath(page, "en"))})`),
    "",
    "## Optional",
    "",
    `- [Full text in English and German](${absoluteUrl("/llms-full.txt")})`,
    "",
    "## Source",
    "",
    `- [GitHub repository](${__REPO_URL__})`,
    `- [Releases](${__REPO_URL__}/releases)`,
    `- [Roadmap](${__REPO_URL__}/blob/main/ROADMAP.md)`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
