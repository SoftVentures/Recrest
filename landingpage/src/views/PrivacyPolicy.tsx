import { Trans, useTranslation } from "react-i18next";

import type { ImprintLoadResult } from "@recrest/shared";

import { useLocale } from "../i18n/react";
import { LEGAL_LAST_REVIEWED, formatLegalDate } from "../lib/legal";
import { pagePath } from "../lib/routes";

type Props = {
  /** Build-time imprint data (see `lib/imprint.ts`). */
  result: ImprintLoadResult;
};

export function PrivacyPolicy({ result }: Props) {
  const { t } = useTranslation();
  const locale = useLocale();
  const imprint = result.ok ? result.imprint : null;

  return (
    <>
      <header className="legal-header">
        <h1>{t("legal.privacy.title")}</h1>
        <p className="legal-subtitle">{t("legal.privacy.subtitle")}</p>
      </header>

      <section>
        <p>{t("legal.privacy.intro")}</p>
      </section>

      <section>
        <h2>{t("legal.privacy.sections.controller")}</h2>
        {imprint ? (
          <address className="legal-address">
            <div>{imprint.name}</div>
            {imprint.owner ? <div>{t("legal.imprint.owner", { name: imprint.owner })}</div> : null}
            {imprint.addressAddition ? <div>{imprint.addressAddition}</div> : null}
            <div>{imprint.street}</div>
            <div>
              {imprint.postalCode} {imprint.city}
            </div>
            <div>{imprint.country}</div>
            <div>
              <a href={`mailto:${imprint.email}`}>{imprint.email}</a>
            </div>
          </address>
        ) : (
          <p>
            <a href={pagePath("imprint", locale)}>{t("legal.nav.imprint")}</a>
          </p>
        )}
      </section>

      <section>
        <h2>{t("legal.privacy.sections.hosting")}</h2>
        <p>
          <Trans
            i18nKey="legal.privacy.hostingBody"
            components={[
              <a
                key="cloudflare-privacy"
                href="https://www.cloudflare.com/privacypolicy/"
                target="_blank"
                rel="noreferrer noopener"
              />,
            ]}
          />
        </p>
      </section>

      <section>
        <h2>{t("legal.privacy.sections.fonts")}</h2>
        <p>{t("legal.privacy.fontsBody")}</p>
      </section>

      <section>
        <h2>{t("legal.privacy.sections.storage")}</h2>
        <p>{t("legal.privacy.storageBody")}</p>
      </section>

      <section>
        <h2>{t("legal.privacy.sections.logs")}</h2>
        <p>{t("legal.privacy.logsBody")}</p>
      </section>

      <section>
        <h2>{t("legal.privacy.sections.crashReporting")}</h2>
        <p>{t("legal.privacy.crashReportingBody")}</p>
      </section>

      <section>
        <h2>{t("legal.privacy.sections.external")}</h2>
        <p>{t("legal.privacy.externalBody")}</p>
      </section>

      <section>
        <h2>{t("legal.privacy.sections.rights")}</h2>
        <p>{t("legal.privacy.rightsBody")}</p>
      </section>

      <section>
        <h2>{t("legal.privacy.sections.changes")}</h2>
        <p>{t("legal.privacy.changesBody")}</p>
      </section>

      <p className="legal-updated">
        {t("legal.lastUpdated", {
          date: formatLegalDate(LEGAL_LAST_REVIEWED, locale),
        })}
      </p>
    </>
  );
}
