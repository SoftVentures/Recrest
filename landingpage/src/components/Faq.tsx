import { useTranslation } from "react-i18next";

import { useLocale } from "../i18n/react";
import { getFaq } from "../lib/faq";

/**
 * Native <details> disclosure — works without JavaScript and keeps every
 * answer in the HTML, which is what FAQ rich results and AI answer engines
 * read. The same entries feed the FAQPage structured data.
 */
export function Faq() {
  const { t } = useTranslation();
  const items = getFaq(useLocale());

  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <div className="wrap">
        <div className="section-head reveal">
          <span className="section-eyebrow">{t("faq.eyebrow")}</span>
          <h2 id="faq-title">{t("faq.title")}</h2>
        </div>
        <div className="faq-list reveal">
          {items.map((item) => (
            <details key={item.q} className="faq-item">
              <summary>
                <h3>{item.q}</h3>
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
