import { useEffect, useId, useState } from "react";

import { useTranslation } from "react-i18next";

import { useDevice } from "../hooks/useDevice";
import { useScrolledNav } from "../hooks/useScrolledNav";
import { useLocale } from "../i18n/react";
import { pagePath, sectionPath } from "../lib/routes";
import { ThemeToggle } from "./ThemeToggle";
import { BrandMark, GithubIcon } from "./icons";

const SECTIONS = [
  { id: "features", key: "nav.overview" },
  { id: "privacy", key: "nav.privacy" },
  { id: "faq", key: "nav.faq" },
  { id: "contribute", key: "nav.contribute" },
] as const;

export function Nav() {
  const { t } = useTranslation();
  const locale = useLocale();
  const scrolled = useScrolledNav();
  const device = useDevice();
  const isNarrow = device.isMobile || device.isTablet;
  const menuId = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isNarrow) setOpen(false);
  }, [isNarrow]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Section anchors carry the home path, so they work from every page (on the
  // home page itself the browser only scrolls — the path does not change).
  const navLinks = SECTIONS.map(({ id, key }) => (
    <a key={id} href={sectionPath(id, locale)} onClick={() => setOpen(false)}>
      {t(key)}
    </a>
  ));

  return (
    <nav className={`nav${scrolled ? " scrolled" : ""}`} aria-label={t("nav.label")}>
      <div className="wrap nav-inner">
        <a href={pagePath("home", locale)} className="brand">
          <span className="brand-mark">
            <BrandMark />
          </span>
          Recrest
        </a>

        {!isNarrow ? <div className="nav-links">{navLinks}</div> : null}

        <div className="nav-right">
          <ThemeToggle />
          {!isNarrow ? (
            <a
              href={__REPO_URL__}
              className="btn btn-ghost btn-sm"
              target="_blank"
              rel="noreferrer noopener"
            >
              <GithubIcon width={14} height={14} />
              {t("nav.github")}
            </a>
          ) : null}
          <a href={pagePath("download", locale)} className="btn btn-primary btn-sm">
            {t("nav.download")}
          </a>
          {isNarrow ? (
            <button
              type="button"
              className="nav-toggle"
              aria-expanded={open}
              aria-controls={menuId}
              aria-label={t("nav.menu")}
              onClick={() => setOpen((v) => !v)}
            >
              <span className={`nav-toggle-bars${open ? " open" : ""}`} />
            </button>
          ) : null}
        </div>
      </div>

      {isNarrow ? (
        <div id={menuId} className={`nav-drawer${open ? " open" : ""}`} hidden={!open}>
          <div className="wrap nav-drawer-inner">
            {navLinks}
            <a
              href={__REPO_URL__}
              className="btn btn-ghost btn-sm"
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => setOpen(false)}
            >
              <GithubIcon width={14} height={14} />
              {t("nav.github")}
            </a>
          </div>
        </div>
      ) : null}
    </nav>
  );
}
