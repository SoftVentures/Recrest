/**
 * The hydrated React islands, wrapped with `withI18n` so Astro only passes a
 * `locale` prop. Kept apart from the static components in `entries.tsx` (and
 * annotated pure) so each island's client chunk carries only what it renders.
 */
import { withI18n } from "../i18n/react";
import { DownloadGrid as DownloadGridView } from "./DownloadGrid";
import { HeroDemo as HeroDemoView } from "./HeroDemo";
import { LanguageSwitcher as LanguageSwitcherView } from "./LanguageSwitcher";
import { Nav as NavView } from "./Nav";
import { ScrollToTop as ScrollToTopView } from "./ScrollToTop";

export const Nav = /* @__PURE__ */ withI18n(NavView);
export const HeroDemo = /* @__PURE__ */ withI18n(HeroDemoView);
export const LanguageSwitcher = /* @__PURE__ */ withI18n(LanguageSwitcherView);
export const ScrollToTop = /* @__PURE__ */ withI18n(ScrollToTopView);
export const DownloadGrid = /* @__PURE__ */ withI18n(DownloadGridView);
