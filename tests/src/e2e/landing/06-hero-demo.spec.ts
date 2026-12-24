import type { Locator, Page } from "@playwright/test";

import { DEMO_VIEWPORT, DemoBridgeMessageType, DemoQueryParam } from "@recrest/shared";

import { expect, test } from "../../fixtures/landing.fixture.js";

/**
 * The hero embeds the **real web app** in an iframe (plan
 * `docs/plans/06-landingpage-live-demo.md`) — there is no hand-built DOM mock
 * left to assert against. Everything here therefore lives on the landingpage
 * side of the boundary: the frame, the still image that stands in until the
 * visitor starts the demo, and the theme/locale contract from `shared/src/constants/demo.ts`. The demo's own
 * rendering is covered by the `app-*` projects; asserting into the iframe is
 * impossible anyway because it is served from a different origin.
 */

const BRIDGE_MESSAGES_GLOBAL = "__demoBridgeMessages";

interface BridgeMessage {
  type: string;
  value: string;
}

/**
 * Record what the landingpage posts into the demo iframe. The iframe is
 * cross-origin, so its `postMessage` cannot be patched directly — wrapping the
 * `contentWindow` getter (only for the demo frame) is the one seam that works
 * without changing production code.
 */
async function captureBridgeMessages(page: Page, globalName: string): Promise<void> {
  await page.addInitScript((name) => {
    const proto = HTMLIFrameElement.prototype;
    const getter = Object.getOwnPropertyDescriptor(proto, "contentWindow")?.get;
    if (!getter) return;
    const sink: unknown[] = [];
    (window as unknown as Record<string, unknown>)[name] = sink;
    Object.defineProperty(proto, "contentWindow", {
      configurable: true,
      get(this: HTMLIFrameElement) {
        const real = getter.call(this) as Window | null;
        if (!this.classList.contains("demo-live-frame")) return real;
        return {
          postMessage: (message: unknown, targetOrigin: string) => {
            sink.push(message);
            real?.postMessage(message, targetOrigin);
          },
        };
      },
    });
  }, globalName);
}

function readBridgeMessages(page: Page, globalName: string): Promise<BridgeMessage[]> {
  return page.evaluate(
    (name) => (window as unknown as Record<string, BridgeMessage[]>)[name] ?? [],
    globalName,
  );
}

/** Click the overlay until the island has hydrated and the iframe appears. */
async function startDemo(page: Page): Promise<Locator> {
  const iframe = page.locator("iframe.demo-live-frame");
  await expect(async () => {
    if ((await iframe.count()) === 0) {
      await page.locator("button.demo-live-overlay").click({ timeout: 1_000 });
    }
    await expect(iframe).toHaveCount(1, { timeout: 500 });
  }).toPass();
  return iframe;
}

async function demoSrcParams(page: Page): Promise<URLSearchParams> {
  const iframe = await startDemo(page);
  const src = await iframe.getAttribute("src");
  expect(src, "demo iframe has a src").toBeTruthy();
  return new URL(src!, page.url()).searchParams;
}

test.describe("landing / hero demo", () => {
  test("the page shows a still image and loads nothing of the demo", async ({ page }) => {
    const demoRequests: string[] = [];
    await page.goto("/");
    const demoUrl = await page.locator(".demo-titlebar-open").getAttribute("href");
    const { origin, pathname } = new URL(demoUrl!, page.url());
    page.on("request", (request) => {
      if (request.url().startsWith(origin + pathname)) demoRequests.push(request.url());
    });
    await page.reload({ waitUntil: "networkidle" });

    // Exactly the image that matches the theme; the other one stays unloaded.
    const light = page.locator(".demo-live-poster-light");
    await light.scrollIntoViewIfNeeded();
    await expect(light).toBeVisible();
    await expect(page.locator(".demo-live-poster-dark")).toBeHidden();
    await expect.poll(() => light.evaluate((el: HTMLImageElement) => el.naturalWidth)).not.toBe(0);

    await expect(page.locator("iframe.demo-live-frame")).toHaveCount(0);
    expect(demoRequests).toEqual([]);
  });

  test("hero renders the live demo iframe at the virtual desktop size", async ({ page }) => {
    await page.goto("/");
    const frame = page.locator(".screenshot-frame.demo-frame");
    await expect(frame).toBeVisible();

    const iframe = await startDemo(page);
    await expect(iframe).toHaveAttribute("width", String(DEMO_VIEWPORT.width));
    await expect(iframe).toHaveAttribute("height", String(DEMO_VIEWPORT.height));

    // The frame renders at the fixed virtual desktop size and is CSS-scaled
    // down to the hero's width, so the embedded app never sees a tiny viewport.
    // `useDemoScale` measures via ResizeObserver, so poll rather than sample.
    // `clientWidth`, not the bounding rect: the hero's parallax transform on an
    // ancestor skews the rect, while the ResizeObserver reads layout width.
    const containerWidth = await page.locator(".demo-live").evaluate((el) => el.clientWidth);
    expect(containerWidth).toBeGreaterThan(0);
    await expect
      .poll(() => iframe.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).a))
      .toBeCloseTo(containerWidth / DEMO_VIEWPORT.width, 2);

    // The titlebar's "open externally" link must point at the same build.
    await expect(iframe).toHaveAttribute("src", /\S/);
    const openHref = await frame.locator(".demo-titlebar-open").getAttribute("href");
    expect(openHref).toBe(await iframe.getAttribute("src"));
  });

  test("a click starts the demo and replaces the still image once it is ready", async ({
    page,
  }) => {
    await page.goto("/");
    const live = page.locator(".demo-live");
    await expect(live.locator("button.demo-live-overlay")).toBeVisible();
    await expect(live).not.toHaveClass(/ready/);

    const iframe = await startDemo(page);

    // The app needs a moment to boot (longer on a cold dev server).
    await expect(live).toHaveClass(/ready/, { timeout: 30_000 });
    await expect(live.locator(".demo-live-overlay")).toHaveCount(0);
    await expect(live.locator(".demo-live-poster")).toHaveCount(0);
    await expect(iframe).toHaveCSS("opacity", "1");
    await expect(iframe).toHaveCSS("pointer-events", "auto");
  });

  test("initial theme + locale ride in on the demo URL query params", async ({ page }) => {
    await page.goto("/");
    const params = await demoSrcParams(page);
    expect(params.get(DemoQueryParam.THEME)).toBe("light");
    expect(params.get(DemoQueryParam.LOCALE)).toBe("en");
  });

  test.describe("pre-seeded dark + de", () => {
    test.use({ uiTheme: "dark", uiLocale: "de" });
    test("the demo URL mirrors the landingpage's seeded theme and locale", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      const params = await demoSrcParams(page);
      expect(params.get(DemoQueryParam.THEME)).toBe("dark");
      expect(params.get(DemoQueryParam.LOCALE)).toBe("de");
    });
  });

  test("toggling the theme posts a set-theme message instead of reloading the iframe", async ({
    page,
  }) => {
    await captureBridgeMessages(page, BRIDGE_MESSAGES_GLOBAL);
    await page.goto("/");
    const iframe = await startDemo(page);
    const srcBefore = await iframe.getAttribute("src");

    await page.getByRole("button", { name: /toggle theme|design umschalten/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await expect
      .poll(async () => {
        const messages = await readBridgeMessages(page, BRIDGE_MESSAGES_GLOBAL);
        return messages.filter(
          (m) => m.type === DemoBridgeMessageType.SET_THEME && m.value === "dark",
        ).length;
      })
      .toBeGreaterThan(0);

    // The bridge exists precisely so the demo keeps its state across toggles.
    await expect(iframe).toHaveAttribute("src", srcBefore!);
  });

  test("switching the language loads the demo in the new locale", async ({ page }) => {
    await page.goto("/");
    await page.locator(".lang-trigger").click();
    await page.getByRole("option", { name: /Deutsch/ }).click();

    // The language is part of the page URL, so the German page boots its own
    // demo with `lng=de` instead of steering the English one via postMessage.
    await expect(page).toHaveURL(/\/de\/$/);
    expect((await demoSrcParams(page)).get(DemoQueryParam.LOCALE)).toBe("de");
  });

  test("hovering the demo frame does not cause a height-jump", async ({ page }) => {
    await page.goto("/");
    const frame = page.locator(".screenshot-frame.demo-frame");
    await expect(frame).toBeVisible();
    // Settle parallax / initial animations before measuring.
    await frame.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);

    const initialHeight = await frame.evaluate((el) => el.getBoundingClientRect().height);

    await frame.locator(".demo-live-overlay").hover();
    await page.waitForTimeout(250);
    const hoverHeight = await frame.evaluate((el) => el.getBoundingClientRect().height);

    // 4 px tolerance for sub-pixel + parallax jitter. The original bug was a
    // 24 px jump from a hover rule that has since been removed; 4 px is still
    // catch-any-real-regression territory but forgiving of the CSS parallax
    // transform that shifts the frame a few pixels on mouse move.
    expect(
      Math.abs(hoverHeight - initialHeight),
      `frame height jumped ${hoverHeight - initialHeight}px on hover`,
    ).toBeLessThanOrEqual(4);
  });
});
