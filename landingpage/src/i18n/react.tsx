import type { ComponentType } from "react";

import { I18nextProvider, useTranslation } from "react-i18next";

import { getI18n } from ".";
import { type Locale, isLocale } from "./locales";

export type WithLocale<P> = P & { locale: Locale };

/**
 * Wrap a component that uses `useTranslation()` so Astro can render it — as a
 * static component or as a hydrated island — with nothing but a `locale` prop.
 * Each island is its own React root, so the provider has to sit inside it.
 */
export function withI18n<P extends object>(Component: ComponentType<P>) {
  function Localized({ locale, ...props }: WithLocale<P>) {
    return (
      <I18nextProvider i18n={getI18n(locale)}>
        <Component {...(props as P)} />
      </I18nextProvider>
    );
  }
  Localized.displayName = `withI18n(${Component.displayName ?? Component.name})`;
  return Localized;
}

/** Locale of the surrounding `withI18n` provider. */
export function useLocale(): Locale {
  const { i18n } = useTranslation();
  return isLocale(i18n.language) ? i18n.language : "en";
}
