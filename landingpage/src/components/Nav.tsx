import { useEffect, useId, useState } from "react";

import { useTranslation } from "react-i18next";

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

/**
 * Must match the `$nav-collapse` breakpoint in `styles/sections.scss`. Inline
 * links vs. drawer is decided by CSS alone, so the prerendered HTML is right at
 * every width before hydration. JS only closes an open drawer once the
 * viewport grows past the breakpoint.
 */
const NAV_COLLAPSE_QUERY = "(max-width: 900px)";

export function Nav() {
  const { t } = useTranslation();
  const locale = useLocale();
  const scrolled = useScrolledNav();
  const menuId = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(NAV_COLLAPSE_QUERY);
    const onChange = () => {
      if (!mq.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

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

  const githubLink = (
    <a
      href={__REPO_URL__}
      className="btn btn-ghost btn-sm nav-github"
      target="_blank"
      rel="noreferrer noopener"
      onClick={() => setOpen(false)}
    >
      <GithubIcon width={14} height={14} />
      {t("nav.github")}
    </a>
  );

  return (
    <nav className={`nav${scrolled ? " scrolled" : ""}`} aria-label={t("nav.label")}>
      <div className="wrap nav-inner">
        <a href={pagePath("home", locale)} className="brand">
          <span className="brand-mark">
            <BrandMark />
          </span>
          Recrest
        </a>

        <div className="nav-links">{navLinks}</div>

        <div className="nav-right">
          <ThemeToggle />
          {githubLink}
          <a href={pagePath("download", locale)} className="btn btn-primary btn-sm">
            {t("nav.download")}
          </a>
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
        </div>
      </div>

      <div id={menuId} className={`nav-drawer${open ? " open" : ""}`} hidden={!open}>
        <div className="wrap nav-drawer-inner">
          {navLinks}
          {githubLink}
        </div>
      </div>
    </nav>
  );
}
