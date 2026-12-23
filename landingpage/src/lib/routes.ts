import { DEFAULT_LOCALE, type Locale, SUPPORTED_LOCALES } from "../i18n/locales";

/**
 * Every page the landingpage ships, by id. EN lives at the root (`/download/`),
 * DE under `/de/` (`/de/download/`) — same slugs in both languages so the
 * hreflang pairs are trivial to derive and the language switcher can map any
 * URL onto its counterpart.
 */
export const PAGES = ["home", "download", "imprint", "privacy-policy", "accessibility"] as const;
export type PageId = (typeof PAGES)[number];

export type LegalPageId = Extract<PageId, "imprint" | "privacy-policy" | "accessibility">;
export const LEGAL_PAGES: readonly LegalPageId[] = ["imprint", "privacy-policy", "accessibility"];

/** `[...locale]` route param for a locale: `undefined` (root) for the default. */
export function localeParam(locale: Locale): string | undefined {
  return locale === DEFAULT_LOCALE ? undefined : locale;
}

/** Static paths for an Astro page under `src/pages/[...locale]/`. */
export function localeStaticPaths() {
  return SUPPORTED_LOCALES.map((locale) => ({
    params: { locale: localeParam(locale) },
    props: { locale },
  }));
}

function localePrefix(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? "" : `/${locale}`;
}

/** Site-relative path of a page in a locale, always with a trailing slash. */
export function pagePath(page: PageId, locale: Locale): string {
  const prefix = localePrefix(locale);
  return page === "home" ? `${prefix}/` : `${prefix}/${page}/`;
}

/** Path of a section on the home page (`/#privacy`, `/de/#privacy`). */
export function sectionPath(section: string, locale: Locale): string {
  return `${pagePath("home", locale)}#${section}`;
}

/** Locale a site-relative pathname belongs to. */
export function localeFromPath(pathname: string): Locale {
  const first = pathname.split("/")[1];
  return SUPPORTED_LOCALES.find((l) => l !== DEFAULT_LOCALE && l === first) ?? DEFAULT_LOCALE;
}

/** Map a pathname onto the same page in another locale. */
export function switchLocalePath(pathname: string, target: Locale): string {
  const current = localeFromPath(pathname);
  const rest = current === DEFAULT_LOCALE ? pathname : pathname.slice(`/${current}`.length) || "/";
  return `${localePrefix(target)}${rest.startsWith("/") ? rest : `/${rest}`}`;
}

/**
 * The old single-page app routed through the hash (`#/download`,
 * `#/legal/imprint`). Links to those still exist in the wild (README, release
 * notes, the GitHub Pages redirect stub), so the home page forwards them to the
 * real pages. Returns the target path, or `null` for ordinary section anchors.
 *
 * The inline head script in `BaseLayout.astro` carries the same mapping in
 * plain JS (it runs before any module loads); this is the tested reference.
 */
export function legacyHashTarget(hash: string, locale: Locale): string | null {
  if (hash === "#/download") return pagePath("download", locale);
  const match = /^#\/legal\/([a-z-]+)$/.exec(hash);
  const slug = match?.[1];
  return slug && (LEGAL_PAGES as readonly string[]).includes(slug)
    ? pagePath(slug as LegalPageId, locale)
    : null;
}
