import { Trans, useTranslation } from "react-i18next";

import { useLocale } from "../i18n/react";
import { getFaq } from "../lib/faq";
import { ChevronDownIcon } from "./icons";

/** Shared `name` turns the <details> into an exclusive accordion. */
const ACCORDION_NAME = "faq";

/**
 * Native <details> disclosure. It works without JavaScript and keeps every
 * answer in the HTML, which is what FAQ rich results and AI answer engines
 * read. The shared `name` makes the browser close the open item when another
 * opens; older browsers simply allow several at once. The same entries feed
 * the FAQPage structured data.
 */
export function Faq() {
  const { t } = useTranslation();
  const items = getFaq(useLocale());

  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <div className="wrap faq-layout">
        <div className="faq-intro reveal">
          <span className="section-eyebrow">{t("faq.eyebrow")}</span>
          <h2 id="faq-title">{t("faq.title")}</h2>
          <p>{t("faq.body")}</p>
          <p className="faq-more">
            <Trans
              i18nKey="faq.more"
              components={{
                1: (
                  <a
                    href={`${__REPO_URL__}/discussions`}
                    target="_blank"
                    rel="noreferrer noopener"
                  />
                ),
              }}
            />
          </p>
        </div>
        <div className="faq-list reveal">
          {items.map((item, i) => (
            <details key={item.q} className="faq-item" name={ACCORDION_NAME} open={i === 0}>
              <summary>
                <h3>{item.q}</h3>
                <span className="faq-chevron" aria-hidden="true">
                  <ChevronDownIcon width={16} height={16} />
                </span>
              </summary>
              <div className="faq-answer">
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
