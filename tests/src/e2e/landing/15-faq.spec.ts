import { expect, test } from "../../fixtures/landing.fixture.js";

/**
 * FAQ accordion — native <details> sharing one `name`, so the browser keeps at
 * most one item open. The first item starts open.
 */
test.describe("landing / faq accordion", () => {
  test("first item is open, opening another closes it", async ({ page }) => {
    await page.goto("/");
    const items = page.locator("#faq details.faq-item");
    expect(await items.count()).toBeGreaterThan(2);

    const first = items.nth(0);
    const second = items.nth(1);
    await expect(first).toHaveAttribute("open", "");
    await expect(second).not.toHaveAttribute("open", "");
    await expect(first.locator(".faq-answer p")).toBeVisible();

    await second.locator("summary").click();
    await expect(second).toHaveAttribute("open", "");
    await expect(first).not.toHaveAttribute("open", "");
    await expect(page.locator("#faq details.faq-item[open]")).toHaveCount(1);
  });

  test("every answer ships in the HTML, open or not", async ({ page }) => {
    await page.goto("/");
    const answers = page.locator("#faq .faq-answer p");
    for (const answer of await answers.all()) {
      expect((await answer.textContent())?.trim().length ?? 0).toBeGreaterThan(40);
    }
  });
});
