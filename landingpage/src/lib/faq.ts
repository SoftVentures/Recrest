import { getI18n } from "../i18n";
import type { Locale } from "../i18n/locales";

export type FaqItem = { q: string; a: string };

/** FAQ entries of a locale — rendered by `Faq` and mirrored into FAQPage JSON-LD and llms.txt. */
export function getFaq(locale: Locale): FaqItem[] {
  const items = getI18n(locale).t("faq.items", { returnObjects: true });
  return Array.isArray(items) ? (items as FaqItem[]) : [];
}
