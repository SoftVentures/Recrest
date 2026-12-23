/** Canonical origin of the landingpage (no trailing slash). Mirrors `site` in astro.config.mjs. */
export const SITE_URL = "https://recrest.soft-ventures.com";

/** The company behind Recrest — linked from the footer and the structured data. */
export const ORGANIZATION = {
  name: "SoftVentures",
  url: "https://soft-ventures.com",
  logo: "https://soft-ventures.com/icon-512.png",
  github: "https://github.com/SoftVentures",
} as const;

/** Shared Open Graph / social preview image (1200×630). */
export const OG_IMAGE = {
  path: "/og/recrest.jpg",
  width: 1200,
  height: 630,
} as const;

export const LOGO_PATH = "/assets/recrest-icon-512.png";

/** Absolute URL on the canonical origin for a site-relative path. */
export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}
