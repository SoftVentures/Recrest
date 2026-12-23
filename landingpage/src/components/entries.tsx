/**
 * React components Astro renders as **static HTML** (no client directive, zero
 * JavaScript shipped), wrapped with `withI18n` so they only need a `locale`
 * prop. Hydrated components live in `islands.tsx` instead, so a client bundle
 * never pulls in page copy it does not need.
 */
import { withI18n } from "../i18n/react";
import { Accessibility as AccessibilityView } from "../views/Accessibility";
import { DownloadPage as DownloadView } from "../views/Download";
import { Imprint as ImprintView } from "../views/Imprint";
import { LegalLayout as LegalLayoutView } from "../views/LegalLayout";
import { PrivacyPolicy as PrivacyPolicyView } from "../views/PrivacyPolicy";
import { Contribute as ContributeView } from "./Contribute";
import { Faq as FaqView } from "./Faq";
import { Features as FeaturesView } from "./Features";
import { Footer as FooterView } from "./Footer";
import { Hero as HeroView } from "./Hero";
import { Privacy as PrivacyView } from "./Privacy";

export const Hero = withI18n(HeroView);
export const Features = withI18n(FeaturesView);
export const Privacy = withI18n(PrivacyView);
export const Faq = withI18n(FaqView);
export const Contribute = withI18n(ContributeView);
export const Footer = withI18n(FooterView);
export const DownloadPage = withI18n(DownloadView);
export const LegalLayout = withI18n(LegalLayoutView);
export const Imprint = withI18n(ImprintView);
export const PrivacyPolicy = withI18n(PrivacyPolicyView);
export const Accessibility = withI18n(AccessibilityView);
