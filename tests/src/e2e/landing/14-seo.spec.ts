import { test as base, expect } from "@playwright/test";

import { test } from "../../fixtures/landing.fixture.js";
import { LANDING_URL } from "../../helpers/constants.js";

/**
 * What crawlers and AI answer engines read: prerendered content (no JS
 * needed), one URL per language with hreflang twins, canonical, structured
 * data, robots.txt and llms.txt. The sitemap only exists in a production
 * build, so it is covered by the landingpage build instead of this spec.
 */

const PAGES = [
  { en: "/", de: "/de/" },
  { en: "/download/", de: "/de/download/" },
  { en: "/imprint/", de: "/de/imprint/" },
  { en: "/privacy-policy/", de: "/de/privacy-policy/" },
  { en: "/accessibility/", de: "/de/accessibility/" },
] as const;

const abs = (path: string) => new URL(path, "https://recrest.soft-ventures.com").toString();

test.describe("landing / seo — head tags", () => {
  for (const pair of PAGES) {
    test(`${pair.en} declares canonical + hreflang twins`, async ({ page }) => {
      await page.goto(pair.en);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", abs(pair.en));
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
        "href",
        abs(pair.en),
      );
      await expect(page.locator('link[rel="alternate"][hreflang="de"]')).toHaveAttribute(
        "href",
        abs(pair.de),
      );
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
        "href",
        abs(pair.en),
      );
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,}/);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:/);
    });
  }

  test("home page carries the product + FAQ structured data", async ({ page }) => {
    await page.goto("/");
    const raw = await page.locator('script[type="application/ld+json"]').textContent();
    const graph = (JSON.parse(raw ?? "{}") as { "@graph": Array<{ "@type": string }> })["@graph"];
    const types = graph.map((node) => node["@type"]);
    expect(types).toEqual(
      expect.arrayContaining(["Organization", "WebSite", "SoftwareApplication", "FAQPage"]),
    );
  });
});

// Plain Playwright test, no fixture: these must work exactly as a crawler sees
// them — no seeded storage, and for the content check no JavaScript at all.
base.describe("landing / seo — crawler view", () => {
  base.use({ baseURL: LANDING_URL });

  base("content is in the HTML without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL: LANDING_URL });
    const page = await context.newPage();
    await page.goto("/de/");
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.locator("h1")).toContainText("Git");
    await expect(page.locator("#features h3")).toHaveCount(6);
    await expect(page.locator("#faq details")).not.toHaveCount(0);
    // Reveal animations must not hide content when no script runs.
    await expect(page.locator("#features .feature-card").first()).toBeVisible();
    await context.close();
  });

  base("a German browser lands on /de/ on its first visit", async ({ browser }) => {
    const context = await browser.newContext({ locale: "de-DE", baseURL: LANDING_URL });
    const page = await context.newPage();
    await page.goto("/download/");
    await expect(page).toHaveURL(/\/de\/download\/$/);
    await context.close();
  });

  base("an English browser stays on the English URL", async ({ browser }) => {
    const context = await browser.newContext({ locale: "en-US", baseURL: LANDING_URL });
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForLoadState("load");
    expect(new URL(page.url()).pathname).toBe("/");
    await context.close();
  });

  base("robots.txt, ai.txt, security.txt and llms.txt are served", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBe(true);
    expect(await robots.text()).toMatch(/Sitemap: https:\/\/recrest\.soft-ventures\.com\//);

    const ai = await request.get("/ai.txt");
    expect(ai.ok()).toBe(true);
    expect(await ai.text()).toMatch(/^User-Agent: \*$/m);

    const security = await request.get("/.well-known/security.txt");
    expect(await security.text()).toMatch(/^Contact: https:/m);

    const llms = await request.get("/llms.txt");
    expect(llms.ok()).toBe(true);
    expect(await llms.text()).toMatch(/^# Recrest/);

    const full = await (await request.get("/llms-full.txt")).text();
    expect(full).toContain("# English");
    expect(full).toContain("# Deutsch");
    expect(full).not.toMatch(/<\/?\d+>|undefined|\[object/);
  });
});
