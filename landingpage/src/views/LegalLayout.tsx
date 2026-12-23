import type { ReactNode } from "react";

import { useTranslation } from "react-i18next";

import { useLocale } from "../i18n/react";
import { LEGAL_PAGES, type LegalPageId, pagePath } from "../lib/routes";

type Props = {
  current: LegalPageId;
  children: ReactNode;
};

const ROUTE_KEYS: Record<LegalPageId, string> = {
  imprint: "legal.nav.imprint",
  "privacy-policy": "legal.nav.privacyPolicy",
  accessibility: "legal.nav.accessibility",
};

export function LegalLayout({ current, children }: Props) {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <main id="main" className="legal-main">
      <div className="wrap legal-wrap">
        <a href={pagePath("home", locale)} className="legal-back">
          ← {t("legal.backToHome")}
        </a>
        <nav className="legal-tabs" aria-label={t("footer.columns.legal")}>
          {LEGAL_PAGES.map((page) => (
            <a
              key={page}
              href={pagePath(page, locale)}
              className={`legal-tab${current === page ? " active" : ""}`}
              aria-current={current === page ? "page" : undefined}
            >
              {t(ROUTE_KEYS[page])}
            </a>
          ))}
        </nav>
        <article className="legal-article">{children}</article>
      </div>
    </main>
  );
}
