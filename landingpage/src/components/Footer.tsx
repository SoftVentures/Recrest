import type { ReactNode } from "react";

import { Trans, useTranslation } from "react-i18next";

import { useLocale } from "../i18n/react";
import { pagePath, sectionPath } from "../lib/routes";
import { ORGANIZATION } from "../lib/site";
import { BrandMark, GithubIcon, RssIcon } from "./icons";

type Props = {
  /** The language-switcher island, passed in by Astro as a named slot. */
  languageSwitcher?: ReactNode;
};

export function Footer({ languageSwitcher }: Props) {
  const { t } = useTranslation();
  const locale = useLocale();
  // Build time — the site is redeployed with every app change and release.
  const year = new Date().getFullYear();

  return (
    <footer>
      <div className="wrap footer-inner">
        <div className="footer-row">
          <div className="footer-brand">
            <a href={pagePath("home", locale)} className="brand">
              <span className="brand-mark">
                <BrandMark />
              </span>
              Recrest
            </a>
            <p>{t("footer.tagline")}</p>
            <p className="footer-made-by">
              <Trans
                i18nKey="footer.madeBy"
                values={{ company: ORGANIZATION.name }}
                components={{ 1: <a href={ORGANIZATION.url} rel="noopener" /> }}
              />
            </p>
          </div>

          <div className="footer-cols">
            <div className="footer-col">
              <h4>{t("footer.columns.product")}</h4>
              <a href={sectionPath("features", locale)}>{t("footer.links.overview")}</a>
              <a href={sectionPath("privacy", locale)}>{t("footer.links.privacy")}</a>
              <a href={sectionPath("faq", locale)}>{t("footer.links.faq")}</a>
              <a href={pagePath("download", locale)}>{t("footer.links.download")}</a>
            </div>
            <div className="footer-col">
              <h4>{t("footer.columns.project")}</h4>
              <a href={__REPO_URL__} target="_blank" rel="noreferrer noopener">
                {t("footer.links.github")}
              </a>
              <a
                href={`${__REPO_URL__}/blob/main/ROADMAP.md`}
                target="_blank"
                rel="noreferrer noopener"
              >
                {t("footer.links.roadmap")}
              </a>
              <a href={`${__REPO_URL__}/issues`} target="_blank" rel="noreferrer noopener">
                {t("footer.links.issues")}
              </a>
              <a href={`${__REPO_URL__}/discussions`} target="_blank" rel="noreferrer noopener">
                {t("footer.links.discussions")}
              </a>
            </div>
            <div className="footer-col">
              <h4>{t("footer.columns.legal")}</h4>
              <a href={pagePath("imprint", locale)}>{t("legal.nav.imprint")}</a>
              <a href={pagePath("privacy-policy", locale)}>{t("legal.nav.privacyPolicy")}</a>
              <a href={pagePath("accessibility", locale)}>{t("legal.nav.accessibility")}</a>
              <a
                href={`${__REPO_URL__}/blob/main/LICENSE`}
                target="_blank"
                rel="noreferrer noopener"
              >
                {t("footer.links.license")}
              </a>
              <a
                href={`${__REPO_URL__}/graphs/contributors`}
                target="_blank"
                rel="noreferrer noopener"
              >
                {t("footer.links.credits")}
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{t("footer.copyright", { year, version: __APP_VERSION__ })}</span>
          <div className="footer-bottom-right">
            {languageSwitcher}
            <div className="footer-social">
              <a
                href={__REPO_URL__}
                className="icon-btn"
                aria-label="GitHub"
                target="_blank"
                rel="noreferrer noopener"
              >
                <GithubIcon />
              </a>
              <a
                href={`${__REPO_URL__}/releases.atom`}
                className="icon-btn"
                aria-label="Release feed"
                target="_blank"
                rel="noreferrer noopener"
              >
                <RssIcon />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
