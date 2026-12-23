import type { ReactNode } from "react";

import { useTranslation } from "react-i18next";

import { ShieldOffIcon } from "../components/icons";
import { useLocale } from "../i18n/react";
import { pagePath } from "../lib/routes";

type Props = {
  /** The download-card grid island (OS highlight + copy button). */
  grid?: ReactNode;
};

export function DownloadPage({ grid }: Props) {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <main id="main" className="download-main">
      <div className="wrap download-wrap">
        <a href={pagePath("home", locale)} className="legal-back">
          ← {t("legal.backToHome")}
        </a>

        <header className="download-header">
          <h1>{t("download.title")}</h1>
          <p className="download-subtitle">{t("download.subtitle")}</p>
        </header>

        <div className="download-disclaimer" role="note">
          <span className="download-disclaimer__icon" aria-hidden="true">
            <ShieldOffIcon width={22} height={22} />
          </span>
          <div className="download-disclaimer__text">
            <h2 className="download-disclaimer__title">{t("download.disclaimer.title")}</h2>
            <p className="download-disclaimer__body">{t("download.disclaimer.body")}</p>
          </div>
        </div>

        {grid}
      </div>
    </main>
  );
}
