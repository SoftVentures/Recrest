import { useTranslation } from "react-i18next";

import { useLocale } from "../i18n/react";
import { pagePath } from "../lib/routes";
import { DownloadIcon } from "./icons";

export function DownloadButton() {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <a href={pagePath("download", locale)} className="btn btn-primary">
      <DownloadIcon />
      {t("hero.downloadFallback")}
    </a>
  );
}
