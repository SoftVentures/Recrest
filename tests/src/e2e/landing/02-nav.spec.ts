import { expect, test } from "../../fixtures/landing.fixture.js";
import { DOWNLOAD_PATH, REPO_URL } from "../../helpers/constants.js";
import { LANDING_COPY } from "../../helpers/selectors.js";

test.describe("landing / nav", () => {
  test("brand + four section links + GitHub + download visible", async ({ page }, testInfo) => {
    await page.goto("/");
    const nav = page.locator("nav.nav");
    await expect(nav).toBeVisible();

    const brand = nav.locator(".brand").first();
    await expect(brand).toContainText("Recrest");

    const isMobile = testInfo.project.name === "landing-mobile";
    if (isMobile) {
      // Below the CSS breakpoint the inline links collapse into a drawer toggle.
      await expect(nav.locator(".nav-links")).toBeHidden();
      await expect(nav.getByRole("button", { name: /open menu/i })).toBeVisible();
    } else {
      await expect(nav.locator(".nav-links a")).toHaveCount(4);
      await expect(nav.locator(".nav-links")).toBeVisible();
      await expect(nav.getByRole("button", { name: /open menu/i })).toBeHidden();
      const githubLink = nav
        .locator(".nav-right a")
        .filter({ hasText: LANDING_COPY.en.nav.github });
      await expect(githubLink).toHaveAttribute("href", REPO_URL);
      await expect(githubLink).toHaveAttribute("target", "_blank");
      await expect(githubLink).toBeVisible();
    }

    // Primary download link stays visible on every viewport.
    const downloadAnchor = nav.locator(`.nav-right a[href="${DOWNLOAD_PATH}"]`);
    await expect(downloadAnchor).toBeVisible();
    await expect(downloadAnchor).toHaveText(LANDING_COPY.en.nav.download);
  });

  // Regression: a 1280px laptop used to get neither the inline links nor the
  // drawer toggle, because the nav was split on device class instead of width.
  for (const width of [1280, 960]) {
    test(`inline links + GitHub visible on a ${width}px laptop`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === "landing-mobile", "desktop widths only");
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const nav = page.locator("nav.nav");
      for (const link of await nav.locator(".nav-links a").all()) {
        await expect(link).toBeVisible();
      }
      await expect(nav.locator(".nav-right > .nav-github")).toBeVisible();
      await expect(nav.getByRole("button", { name: /open menu/i })).toBeHidden();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("scroll past 8px toggles the .scrolled class", async ({ page }) => {
    await page.goto("/");
    const nav = page.locator("nav.nav");
    await expect(nav).not.toHaveClass(/scrolled/);
    await page.evaluate(() => window.scrollTo(0, 200));
    await expect(nav).toHaveClass(/scrolled/);
  });

  test("clicking nav.contribute scrolls #contribute into view", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "landing-mobile", "nav-links hidden under 720px");
    await page.goto("/");
    const contributeLink = page
      .locator("nav.nav .nav-links a")
      .filter({ hasText: LANDING_COPY.en.nav.contribute });
    await contributeLink.click();
    await expect(page).toHaveURL(/#contribute$/);
    const section = page.locator("#contribute");
    // Wait for smooth-scroll to settle before measuring.
    await expect
      .poll(
        async () =>
          section.evaluate((el) => {
            const r = el.getBoundingClientRect();
            return r.top < window.innerHeight && r.bottom > 0;
          }),
        { timeout: 3000 },
      )
      .toBe(true);
  });
});
