import { useTranslation } from "react-i18next";

import { THEME_TOGGLE_ATTR } from "../lib/theme";
import { MoonIcon, SunIcon } from "./icons";

/**
 * Presentational only. The click is handled by a delegated listener in
 * `BaseLayout.astro`, so the toggle already works before the nav island has
 * hydrated. Both icons are rendered and CSS shows the matching one
 * (`.theme-icon-*` in sections.scss): the head script stamps `data-theme`
 * before first paint, which the server cannot know, so the prerendered HTML and
 * the hydrated island never disagree.
 */
export function ThemeToggle() {
  const { t } = useTranslation();
  const label = t("nav.toggleTheme");

  return (
    <button
      type="button"
      className="icon-btn"
      aria-label={label}
      title={label}
      {...{ [THEME_TOGGLE_ATTR]: "" }}
    >
      <SunIcon className="theme-icon-light" />
      <MoonIcon className="theme-icon-dark" />
    </button>
  );
}
