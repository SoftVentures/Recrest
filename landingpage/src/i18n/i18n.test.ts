import { describe, expect, it } from "vitest";

import { getFaq } from "../lib/faq";
import de from "./de.json";
import en from "./en.json";

function keys(obj: unknown, prefix = ""): string[] {
  if (obj === null || typeof obj !== "object") return [prefix];
  if (Array.isArray(obj)) return [`${prefix}[${obj.length}]`];
  return Object.entries(obj).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

describe("landingpage locale bundles", () => {
  it("EN and DE carry exactly the same keys (and array lengths)", () => {
    expect(keys(de).sort()).toEqual(keys(en).sort());
  });

  it("every FAQ entry has a question and an answer in both languages", () => {
    for (const locale of ["en", "de"] as const) {
      const faq = getFaq(locale);
      expect(faq.length).toBeGreaterThan(0);
      for (const item of faq) {
        expect(item.q.trim()).not.toBe("");
        expect(item.a.trim()).not.toBe("");
      }
    }
  });

  it("meta descriptions stay within what search results display", () => {
    for (const bundle of [en, de]) {
      for (const page of Object.values(bundle.meta)) {
        expect(page.description.length).toBeLessThanOrEqual(170);
        expect(page.title.length).toBeLessThanOrEqual(70);
      }
    }
  });
});
