import { describe, expect, it } from "vitest";

import {
  PAGES,
  legacyHashTarget,
  localeFromPath,
  localeParam,
  pagePath,
  sectionPath,
  switchLocalePath,
} from "./routes";

describe("pagePath", () => {
  it("serves English at the root and German under /de/", () => {
    expect(pagePath("home", "en")).toBe("/");
    expect(pagePath("home", "de")).toBe("/de/");
    expect(pagePath("download", "en")).toBe("/download/");
    expect(pagePath("privacy-policy", "de")).toBe("/de/privacy-policy/");
  });

  it("always ends in a slash (matches trailingSlash: always)", () => {
    for (const page of PAGES) {
      expect(pagePath(page, "en").endsWith("/")).toBe(true);
      expect(pagePath(page, "de").endsWith("/")).toBe(true);
    }
  });
});

describe("sectionPath", () => {
  it("anchors sections on the localized home page", () => {
    expect(sectionPath("privacy", "en")).toBe("/#privacy");
    expect(sectionPath("faq", "de")).toBe("/de/#faq");
  });
});

describe("localeParam", () => {
  it("maps the default locale to the root route", () => {
    expect(localeParam("en")).toBeUndefined();
    expect(localeParam("de")).toBe("de");
  });
});

describe("localeFromPath / switchLocalePath", () => {
  it("detects the locale prefix", () => {
    expect(localeFromPath("/")).toBe("en");
    expect(localeFromPath("/download/")).toBe("en");
    expect(localeFromPath("/de/")).toBe("de");
    expect(localeFromPath("/de/imprint/")).toBe("de");
    // A path that merely starts with "de" is not the German site.
    expect(localeFromPath("/demo/")).toBe("en");
  });

  it("maps every page onto its twin in both directions", () => {
    for (const page of PAGES) {
      expect(switchLocalePath(pagePath(page, "en"), "de")).toBe(pagePath(page, "de"));
      expect(switchLocalePath(pagePath(page, "de"), "en")).toBe(pagePath(page, "en"));
      expect(switchLocalePath(pagePath(page, "en"), "en")).toBe(pagePath(page, "en"));
    }
  });

  it("handles the bare /de without a trailing slash", () => {
    expect(switchLocalePath("/de", "en")).toBe("/");
  });
});

describe("legacyHashTarget", () => {
  it("forwards the old SPA hash routes to real pages", () => {
    expect(legacyHashTarget("#/download", "en")).toBe("/download/");
    expect(legacyHashTarget("#/legal/imprint", "en")).toBe("/imprint/");
    expect(legacyHashTarget("#/legal/privacy-policy", "de")).toBe("/de/privacy-policy/");
    expect(legacyHashTarget("#/legal/accessibility", "en")).toBe("/accessibility/");
  });

  it("leaves ordinary anchors and unknown routes alone", () => {
    expect(legacyHashTarget("#privacy", "en")).toBeNull();
    expect(legacyHashTarget("", "en")).toBeNull();
    expect(legacyHashTarget("#/legal/unknown", "en")).toBeNull();
  });
});
