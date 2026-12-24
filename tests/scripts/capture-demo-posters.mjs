/* global console, process, URL */
// Captures the still images the landingpage shows until the live demo starts.
// Usage: yarn capture:demo-posters [demo-url]   (default: the deployed demo)
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";

import { DEMO_VIEWPORT, DemoQueryParam } from "@recrest/shared";

const base = process.argv[2] ?? "https://recrest.soft-ventures.com/demo/";
const target = fileURLToPath(new URL("../../landingpage/src/assets/demo/", import.meta.url));

const browser = await chromium.launch();
for (const locale of ["en", "de"]) {
  for (const theme of ["light", "dark"]) {
    const page = await browser.newPage({
      viewport: DEMO_VIEWPORT,
      deviceScaleFactor: 2,
      reducedMotion: "reduce",
    });
    const url = new URL(base);
    url.searchParams.set(DemoQueryParam.THEME, theme);
    url.searchParams.set(DemoQueryParam.LOCALE, locale);
    await page.goto(url.href, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500); // the chart's entrance animation
    await page.screenshot({ path: `${target}${locale}-${theme}.png` });
    await page.close();
    console.log(`captured ${locale}-${theme}.png`);
  }
}
await browser.close();
