import type { APIRoute } from "astro";

import { getI18n } from "../i18n";
import { LOCALE_META, type Locale, SUPPORTED_LOCALES } from "../i18n/locales";
import { getFaq } from "../lib/faq";
import { pagePath } from "../lib/routes";
import { ORGANIZATION, absoluteUrl } from "../lib/site";

/**
 * /llms-full.txt (https://llmstxt.org) — the complete copy of the product pages
 * in both languages as one document. The short version is /llms.txt. Everything
 * comes from the locale files, so it cannot drift from the site.
 */
function section(locale: Locale): string[] {
  const i18n = getI18n(locale);
  // Drops the numbered <1>…</1> markers that <Trans> needs.
  const t = (key: string) => String(i18n.t(key)).replace(/<\/?\d+>/g, "");
  const list = (key: string) => {
    const items = i18n.t(key, { returnObjects: true }) as unknown;
    return Array.isArray(items) ? items.map((item, i) => `${i + 1}. ${String(item)}`) : [];
  };
  return [
    `# ${LOCALE_META[locale].label} — ${absoluteUrl(pagePath("home", locale))}`,
    "",
    `> ${t("meta.home.description")}`,
    "",
    `## ${t("hero.titleLine1")} ${t("hero.titleLine2")}`,
    "",
    `## ${t("features.title")}`,
    "",
    t("features.body"),
    "",
    ...["repos", "prs", "ci", "git", "activity", "keyboard"].flatMap((key) => [
      `### ${t(`features.items.${key}.title`)}`,
      "",
      t(`features.items.${key}.body`),
      "",
    ]),
    `## ${t("privacy.title")}`,
    "",
    t("privacy.body"),
    "",
    ...["noServers", "keychain", "native", "offline"].map(
      (key) => `- **${t(`privacy.bullets.${key}.title`)}** ${t(`privacy.bullets.${key}.body`)}`,
    ),
    "",
    `## ${t("faq.title")}`,
    "",
    ...getFaq(locale).flatMap((item) => [`### ${item.q}`, "", item.a, ""]),
    `## ${t("download.title")}`,
    "",
    t("download.subtitle"),
    "",
    `- macOS: ${t("download.osSub.macos")}`,
    `- Windows: ${t("download.osSub.windows")}`,
    `- Linux: ${t("download.osSub.linux")}`,
    "",
    `${absoluteUrl(pagePath("download", locale))}`,
    "",
    `### ${t("download.disclaimer.title")}`,
    "",
    t("download.disclaimer.body"),
    "",
    ...(["macos", "windows"] as const).flatMap((os) => [
      `### ${t("download.install.heading")}: ${os === "macos" ? "macOS" : "Windows"}`,
      "",
      ...list(`download.install.${os}`),
      "",
    ]),
    `## ${t("contribute.title")}`,
    "",
    t("contribute.body"),
    "",
  ];
}

export const GET: APIRoute = () => {
  const lines = [
    "# Recrest",
    "",
    `Developed by ${ORGANIZATION.name} (${ORGANIZATION.url}). MIT license. Current version: ${__APP_VERSION__}.`,
    `Source: ${__REPO_URL__}`,
    `Summary: ${absoluteUrl("/llms.txt")}`,
    "",
    ...SUPPORTED_LOCALES.flatMap(section),
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
