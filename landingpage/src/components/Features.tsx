import type { ComponentType, SVGProps } from "react";

import { Trans, useTranslation } from "react-i18next";

import {
  ActivityIcon,
  BranchIcon,
  CheckSmallIcon,
  GitPullRequestIcon,
  GridIcon,
  TerminalIcon,
} from "./icons";

type FeatureKey = "repos" | "prs" | "ci" | "git" | "activity" | "keyboard";

const FEATURES: Array<{ key: FeatureKey; Icon: ComponentType<SVGProps<SVGSVGElement>> }> = [
  { key: "repos", Icon: GridIcon },
  { key: "prs", Icon: GitPullRequestIcon },
  { key: "ci", Icon: CheckSmallIcon },
  { key: "git", Icon: BranchIcon },
  { key: "activity", Icon: ActivityIcon },
  { key: "keyboard", Icon: TerminalIcon },
];

/** What Recrest does, in plain words — the section search engines and AI
 *  answers quote when someone asks what the app is for. */
export function Features() {
  const { t } = useTranslation();

  return (
    <section id="features" className="features" aria-labelledby="features-title">
      <div className="wrap">
        <div className="section-head reveal">
          <span className="section-eyebrow">{t("features.eyebrow")}</span>
          <h2 id="features-title">
            <Trans i18nKey="features.title" components={{ 1: <span className="ac" /> }} />
          </h2>
          <p>{t("features.body")}</p>
        </div>

        <ul className="feature-grid">
          {FEATURES.map(({ key, Icon }, i) => (
            <li key={key} className={`feature-card reveal reveal-delay-${(i % 3) + 1}`}>
              <div className="feature-card-ico" aria-hidden="true">
                <Icon width={18} height={18} />
              </div>
              <h3>{t(`features.items.${key}.title`)}</h3>
              <p>{t(`features.items.${key}.body`)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
