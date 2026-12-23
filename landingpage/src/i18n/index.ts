import i18next, { type i18n as I18n } from "i18next";

import de from "./de.json";
import en from "./en.json";
import type { Locale } from "./locales";

export * from "./locales";

const instances = new Map<Locale, I18n>();

/**
 * One fully initialised i18next instance per locale. The locale comes from the
 * URL (`/` vs `/de/`), not from a detector, so every prerendered page and every
 * island hydrated on it agree on the language without any runtime negotiation.
 * Resources are bundled inline, so init is synchronous (`initAsync: false`).
 */
export function getI18n(locale: Locale): I18n {
  let instance = instances.get(locale);
  if (!instance) {
    instance = i18next.createInstance();
    void instance.init({
      lng: locale,
      fallbackLng: "en",
      resources: { en: { translation: en }, de: { translation: de } },
      interpolation: { escapeValue: false },
      initAsync: false,
    });
    instances.set(locale, instance);
  }
  return instance;
}
