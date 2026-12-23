import type { Locale } from "../i18n/locales";
import type { FaqItem } from "./faq";
import { type PageId, pagePath } from "./routes";
import { LOGO_PATH, OG_IMAGE, ORGANIZATION, SITE_URL, absoluteUrl } from "./site";

/**
 * schema.org structured data, emitted as one JSON-LD `@graph` per page.
 *
 * The graph ties three entities together by `@id`: the company
 * (Organization, on soft-ventures.com), the site (WebSite) and the product
 * (SoftwareApplication). Search engines use it for rich results; AI answer
 * engines use it to attribute facts — "Recrest, a free desktop app by
 * SoftVentures" — which is the point of linking product and company.
 */

type JsonLd = Record<string, unknown>;

export const ORGANIZATION_ID = `${ORGANIZATION.url}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;

export interface PageSeo {
  locale: Locale;
  page: PageId;
  title: string;
  description: string;
  /** Description of the product itself (the home page's), same on every page. */
  productDescription: string;
  /** Visible name of the page for the breadcrumb trail (subpages only). */
  breadcrumbName?: string;
  /** Name of the home page in the breadcrumb trail. */
  homeName: string;
  faq?: FaqItem[];
  features?: string[];
}

export function organization(): JsonLd {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: ORGANIZATION.name,
    url: ORGANIZATION.url,
    logo: ORGANIZATION.logo,
    sameAs: [ORGANIZATION.github],
  };
}

export function website(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: "Recrest",
    inLanguage: ["en", "de"],
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function softwareApplication(
  locale: Locale,
  description: string,
  features: string[] = [],
): JsonLd {
  return {
    "@type": "SoftwareApplication",
    "@id": SOFTWARE_ID,
    name: "Recrest",
    description,
    url: absoluteUrl(pagePath("home", locale)),
    downloadUrl: absoluteUrl(pagePath("download", locale)),
    applicationCategory: "DeveloperApplication",
    applicationSubCategory: "Git dashboard",
    operatingSystem: "macOS, Windows, Linux",
    softwareVersion: __APP_VERSION__,
    license: "https://opensource.org/licenses/MIT",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    image: absoluteUrl(OG_IMAGE.path),
    screenshot: absoluteUrl(OG_IMAGE.path),
    logo: absoluteUrl(LOGO_PATH),
    ...(features.length > 0 ? { featureList: features } : {}),
    author: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
    sameAs: [__REPO_URL__],
  };
}

function webPage(seo: PageSeo, url: string): JsonLd {
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: seo.title,
    description: seo.description,
    inLanguage: seo.locale,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": SOFTWARE_ID },
    primaryImageOfPage: absoluteUrl(OG_IMAGE.path),
    ...(seo.page !== "home" ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
  };
}

function breadcrumb(seo: PageSeo, url: string): JsonLd {
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: seo.homeName,
        item: absoluteUrl(pagePath("home", seo.locale)),
      },
      { "@type": "ListItem", position: 2, name: seo.breadcrumbName ?? seo.title, item: url },
    ],
  };
}

function faqPage(items: FaqItem[], url: string, locale: Locale): JsonLd {
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    inLanguage: locale,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** The full JSON-LD document for a page. */
export function buildJsonLd(seo: PageSeo): JsonLd {
  const url = absoluteUrl(pagePath(seo.page, seo.locale));
  const graph: JsonLd[] = [
    organization(),
    website(),
    softwareApplication(seo.locale, seo.productDescription, seo.features),
    webPage(seo, url),
  ];
  if (seo.page !== "home") graph.push(breadcrumb(seo, url));
  if (seo.faq && seo.faq.length > 0) graph.push(faqPage(seo.faq, url, seo.locale));
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Serialise for a <script type="application/ld+json"> without breaking out of it. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
