import { describe, expect, it } from "vitest";

import { ORGANIZATION_ID, SOFTWARE_ID, WEBSITE_ID, buildJsonLd, serializeJsonLd } from "./seo";

type Node = Record<string, unknown>;
const graphOf = (doc: Node) => doc["@graph"] as Node[];
const byType = (doc: Node, type: string) => graphOf(doc).find((n) => n["@type"] === type);

const base = {
  title: "Recrest",
  description: "Page description",
  productDescription: "Product description",
  homeName: "Recrest",
};

describe("buildJsonLd", () => {
  it("links company, site and product by @id", () => {
    const doc = buildJsonLd({ ...base, locale: "en", page: "home" });
    expect(doc["@context"]).toBe("https://schema.org");

    expect(byType(doc, "Organization")?.["@id"]).toBe(ORGANIZATION_ID);
    expect(byType(doc, "WebSite")?.publisher).toEqual({ "@id": ORGANIZATION_ID });

    const app = byType(doc, "SoftwareApplication");
    expect(app?.["@id"]).toBe(SOFTWARE_ID);
    expect(app?.publisher).toEqual({ "@id": ORGANIZATION_ID });
    expect(app?.description).toBe("Product description");
    expect(app?.offers).toMatchObject({ price: "0" });

    const page = byType(doc, "WebPage");
    expect(page?.isPartOf).toEqual({ "@id": WEBSITE_ID });
    expect(page?.url).toBe("https://recrest.soft-ventures.com/");
  });

  it("adds a breadcrumb on subpages only", () => {
    expect(byType(buildJsonLd({ ...base, locale: "en", page: "home" }), "BreadcrumbList")).toBe(
      undefined,
    );
    const doc = buildJsonLd({ ...base, locale: "de", page: "download", breadcrumbName: "DL" });
    const crumbs = byType(doc, "BreadcrumbList")?.itemListElement as Node[];
    expect(crumbs).toHaveLength(2);
    expect(crumbs[0]?.item).toBe("https://recrest.soft-ventures.com/de/");
    expect(crumbs[1]).toMatchObject({
      name: "DL",
      item: "https://recrest.soft-ventures.com/de/download/",
    });
  });

  it("emits FAQPage only when FAQ entries are given", () => {
    const doc = buildJsonLd({
      ...base,
      locale: "en",
      page: "home",
      faq: [{ q: "Is it free?", a: "Yes." }],
    });
    const faq = byType(doc, "FAQPage")?.mainEntity as Node[];
    expect(faq[0]).toMatchObject({ name: "Is it free?", acceptedAnswer: { text: "Yes." } });
  });
});

describe("serializeJsonLd", () => {
  it("cannot break out of the script element", () => {
    expect(serializeJsonLd({ text: "</script><script>" })).not.toContain("</script>");
  });
});
