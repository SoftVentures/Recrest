// @ts-check
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import postbuild from "./integrations/postbuild.mjs";

const rootPkg = JSON.parse(
  readFileSync(fileURLToPath(new URL("../package.json", import.meta.url)), "utf8"),
);

/** Canonical origin. Mirrored in `src/lib/site.ts` (SITE_URL) for runtime code. */
const SITE = "https://recrest.soft-ventures.com";

// Static site, prerendered per locale: every page ships as finished HTML so
// search engines and AI crawlers (most of which run no JavaScript) see the
// real content. Interactive bits (nav, live demo, language switcher, download
// highlight) are React islands hydrated on top.
export default defineConfig({
  site: SITE,
  // Directory URLs with a trailing slash (`/download/`) — matches what
  // Cloudflare's static-asset handler serves, so canonicals never redirect.
  trailingSlash: "always",
  build: { format: "directory" },
  outDir: "dist",
  server: { port: 4321 },
  devToolbar: { enabled: false },
  integrations: [
    react(),
    sitemap({
      // Emits <xhtml:link rel="alternate" hreflang> for every EN/DE pair.
      i18n: { defaultLocale: "en", locales: { en: "en", de: "de" } },
      filter: (page) => !/\/404\/?$/.test(page),
      // No lastmod: the build time would mark every page as changed on every
      // deploy, and search engines then ignore the field altogether.
      serialize(item) {
        const english = item.links?.find((link) => link.lang === "en");
        // A new array: both language versions of a page share the original.
        if (english && item.links) {
          item.links = [...item.links, { lang: "x-default", url: english.url }];
        }
        return item;
      },
    }),
    postbuild(),
  ],
  vite: {
    // Same env file as the rest of the monorepo (repo-root `.env`), which
    // carries the imprint values for local builds.
    envDir: fileURLToPath(new URL("..", import.meta.url)),
    define: {
      __APP_VERSION__: JSON.stringify(rootPkg.version),
      __REPO_URL__: JSON.stringify("https://github.com/SoftVentures/Recrest"),
    },
    server: { strictPort: true },
    preview: { strictPort: true },
    // No inlined assets: the CSP only allows fonts and scripts from files.
    build: { target: "es2022", assetsInlineLimit: 0 },
  },
});
