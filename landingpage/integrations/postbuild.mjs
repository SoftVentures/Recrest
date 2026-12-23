// @ts-check
import { createHash } from "node:crypto";
import {
  appendFileSync,
  copyFileSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmdirSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** Cloudflare rejects longer lines in `_headers`. */
const MAX_HEADER_LINE = 2000;

/**
 * CSP hashes of every executable inline script in the given HTML documents.
 * JSON-LD is data, not a script, and needs none.
 * @param {string[]} documents
 */
export function inlineScriptHashes(documents) {
  const hashes = new Set();
  for (const html of documents) {
    for (const [, attributes = "", code = ""] of html.matchAll(
      /<script\b([^>]*)>([\s\S]*?)<\/script[^>]*>/gi,
    )) {
      if (/\bsrc=|application\/ld\+json/.test(attributes)) continue;
      hashes.add(`'sha256-${createHash("sha256").update(code, "utf8").digest("base64")}'`);
    }
  }
  return [...hashes].sort();
}

/** @param {string[]} documents */
export function contentSecurityPolicy(documents) {
  return [
    "default-src 'self'",
    `script-src 'self' ${inlineScriptHashes(documents).join(" ")} https://static.cloudflareinsights.com`,
    // Inline style attributes (parallax, demo scale) cannot be hashed.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' https://cloudflareinsights.com",
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join("; ");
}

/**
 * The live demo is the app itself: it brings an inline boot script, and it
 * would fetch commit avatars from Gravatar. Limiting it to its own origin
 * keeps the promise next to it ("nothing leaves your browser"); the app falls
 * back to initials.
 */
const DEMO_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
].join("; ");

/**
 * Finishes the static output for Cloudflare. Must run after the sitemap
 * integration, and before `build:demo` adds the app under `demo/`.
 * @returns {import("astro").AstroIntegration}
 */
export default function postbuild() {
  return {
    name: "recrest-postbuild",
    hooks: {
      "astro:build:done": ({ dir }) => {
        const dist = fileURLToPath(dir);

        // Cloudflare looks for the nearest `404.html`; Astro only
        // special-cases the one at the root.
        renameSync(join(dist, "de/404/index.html"), join(dist, "de/404.html"));
        rmdirSync(join(dist, "de/404"));

        // The address tools and crawlers try first, next to sitemap-index.xml.
        copyFileSync(join(dist, "sitemap-0.xml"), join(dist, "sitemap.xml"));

        const documents = readdirSync(dist, { recursive: true, encoding: "utf8" })
          .filter((file) => file.endsWith(".html"))
          .map((file) => readFileSync(join(dist, file), "utf8"));
        const header = `  Content-Security-Policy: ${contentSecurityPolicy(documents)}`;
        if (header.length > MAX_HEADER_LINE) {
          throw new Error(
            `The CSP header has ${header.length} characters, more than Cloudflare allows.`,
          );
        }
        appendFileSync(
          join(dist, "_headers"),
          `\n/*\n${header}\n\n/demo/*\n  ! Content-Security-Policy\n  Content-Security-Policy: ${DEMO_CSP}\n`,
        );
      },
    },
  };
}
