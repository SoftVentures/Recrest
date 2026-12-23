export const SUPPORTED_LOCALES = ["en", "de"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/**
 * localStorage key of the visitor's explicit language choice. Read by the
 * inline head script (first-visit redirect to `/de/`) and written by the
 * language switcher. Named in the privacy policy — keep them in sync.
 */
export const LOCALE_STORAGE_KEY = "recrest-landing-locale";

/** localStorage key of the colour theme. Named in the privacy policy. */
export const THEME_STORAGE_KEY = "recrest-landing-theme";

/**
 * localStorage key of the objection to web analytics ("1" = opted out). Named
 * in the privacy policy, like the two above.
 */
export const ANALYTICS_OPT_OUT_KEY = "recrest-landing-analytics-optout";

/** `og:locale` tag and native display name per locale. */
export const LOCALE_META: Record<Locale, { og: string; label: string }> = {
  en: { og: "en_US", label: "English" },
  de: { og: "de_DE", label: "Deutsch" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}
