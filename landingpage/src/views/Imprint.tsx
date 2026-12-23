import { Trans, useTranslation } from "react-i18next";

import type { ImprintLoadResult } from "@recrest/shared";

type Props = {
  /** Build-time imprint data (see `lib/imprint.ts`). */
  result: ImprintLoadResult;
};

export function Imprint({ result }: Props) {
  const { t } = useTranslation();

  if (!result.ok) {
    return (
      <>
        <header className="legal-header">
          <h1>{t("legal.imprint.title")}</h1>
          <p className="legal-subtitle">{t("legal.imprint.subtitle")}</p>
        </header>
        <div className="legal-missing" role="note">
          <strong>{t("legal.imprint.missing.title")}</strong>
          <p>
            <Trans
              i18nKey="legal.imprint.missing.body"
              values={{ keys: result.error.missing.join(", ") }}
            />
          </p>
        </div>
      </>
    );
  }

  const { imprint } = result;
  const details = (["legalForm", "register", "vatId", "businessId"] as const).flatMap((key) => {
    const value = imprint[key];
    return value ? [{ key, value }] : [];
  });

  return (
    <>
      <header className="legal-header">
        <h1>{t("legal.imprint.title")}</h1>
        <p className="legal-subtitle">{t("legal.imprint.subtitle")}</p>
      </header>

      <section>
        <h2>{t("legal.imprint.sections.provider")}</h2>
        <address className="legal-address">
          <div>{imprint.name}</div>
          {imprint.owner ? <div>{t("legal.imprint.owner", { name: imprint.owner })}</div> : null}
          {imprint.addressAddition ? <div>{imprint.addressAddition}</div> : null}
          <div>{imprint.street}</div>
          <div>
            {imprint.postalCode} {imprint.city}
          </div>
          <div>{imprint.country}</div>
        </address>
        {details.length > 0 ? (
          <ul className="legal-kv">
            {details.map(({ key, value }) => (
              <li key={key}>
                <span>{t(`legal.imprint.details.${key}`)}:</span> {value}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section>
        <h2>{t("legal.imprint.sections.contact")}</h2>
        <ul className="legal-kv">
          <li>
            <span>E-Mail:</span> <a href={`mailto:${imprint.email}`}>{imprint.email}</a>
          </li>
          {imprint.phone ? (
            <li>
              <span>Tel.:</span>{" "}
              <a href={`tel:${imprint.phone.replace(/\s/g, "")}`}>{imprint.phone}</a>
            </li>
          ) : null}
        </ul>
      </section>

      {imprint.responsiblePerson ? (
        <section>
          <h2>{t("legal.imprint.sections.responsible")}</h2>
          <p>
            {imprint.responsiblePerson}
            <br />
            {imprint.responsibleAddress ?? (
              <>
                {imprint.street}
                <br />
                {imprint.postalCode} {imprint.city}
              </>
            )}
          </p>
        </section>
      ) : null}

      <section>
        <h2>{t("legal.imprint.sections.liability")}</h2>
        <p>{t("legal.imprint.liabilityBody")}</p>
      </section>

      <section>
        <h2>{t("legal.imprint.sections.disclaimer")}</h2>
        <p>{t("legal.imprint.disclaimerBody")}</p>
      </section>

      <section>
        <h2>{t("legal.imprint.sections.copyright")}</h2>
        <p>{t("legal.imprint.copyrightBody")}</p>
      </section>
    </>
  );
}
