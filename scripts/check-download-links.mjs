#!/usr/bin/env node
/**
 * Guards the landing page's download buttons against pointing at a release that
 * is not published (yet).
 *
 * `landingpage/src/lib/downloadUrl.ts` builds
 * `<repo>/releases/download/v<version>/recrest-v<version>-<platform>.<ext>`,
 * where `<version>` is the root package.json version frozen in at BUILD time by
 * the `__APP_VERSION__` define (`landingpage/astro.config.mjs`). The URL is
 * pinned to that tag on purpose: the earlier `/releases/latest/download/…`
 * shape resolved at CLICK time, so every page still built for the previous
 * version (the live deploy until it rebuilt, any cached HTML) 404'd the moment
 * a newer release was published. A tag-pinned URL stays valid for as long as
 * the release exists.
 *
 * What can still go wrong is the other end of the window. release-please bumps
 * the version in a commit of its own; the tag push then produces a DRAFT release
 * which a human publishes by hand, and a draft's assets are not downloadable
 * for visitors. That bump commit lands on `main`, which Cloudflare builds and
 * deploys on every push, so the site is rebuilt inside that window
 * with every download button pointing at a release nobody can see yet. Nothing
 * else says so: `tests/src/e2e/landing/05-download-button.spec.ts` compares the
 * rendered href against `EXPECTED_DOWNLOAD_ASSETS`, which is spelled from the
 * same version, so the spec stays green while the buttons are dead.
 *
 * This script is the half of that assertion the browser can never make: it asks
 * GitHub whether the files exist. It runs in CI only — a runtime lookup from the
 * visitor's browser would send every visitor's IP to GitHub, which is exactly
 * what the landing page's privacy section promises does not happen.
 *
 * It checks two things:
 *   1. the two hard-coded asset catalogues agree — the one the page renders
 *      (`landingpage/src/lib/downloadUrl.ts`) and the one the E2E spec asserts
 *      (`tests/src/helpers/constants.ts`). The latter is duplicated on purpose;
 *      this is what keeps the duplication honest without importing one into the
 *      other.
 *   2. every file the page links can be downloaded by a visitor. That fails for
 *      a missing file, a missing release and a draft alike.
 *
 * Runs first in `yarn build:cloudflare`, the build command of the Cloudflare
 * Workers Builds integration, so a page that would ship dead buttons is never
 * deployed and the previously deployed one — whose tag-pinned links still
 * work — stays live. Deliberately NOT part of `ci.yml`:
 * on a release PR the version is bumped before the release exists, and a
 * required gate that goes red on every release PR is the exact failure mode the
 * comment on `EXPECTED_APP_VERSION` argues against.
 *
 * Usage:
 *   node scripts/check-download-links.mjs                 check the release of the package.json version
 *   node scripts/check-download-links.mjs --version=1.2.3   pretend the page was built at this
 *                                                         version (failure-case drill)
 *   node scripts/check-download-links.mjs --production-only  skip on Workers Builds preview
 *                                                         builds (any branch but main)
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildDownloadUrl, getChannelsForOs } from "../landingpage/src/lib/downloadUrl.ts";
import {
  EXPECTED_APP_VERSION,
  EXPECTED_DOWNLOAD_ASSETS,
  REPO_URL,
} from "../tests/src/helpers/constants.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TAG = "[check-download-links]";

/** Order is irrelevant to GitHub but not to the cross-check below: the E2E spec
 *  asserts the links in exactly this order, so the comparison keeps it. */
const PLATFORMS = ["macos", "windows", "linux"];

const arg = (name) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit?.slice(name.length + 3) || undefined;
};

function fail(message, hint) {
  console.error(`\n${TAG} FAIL: ${message}\n`);
  if (hint) console.error(`${hint}\n`);
  process.exit(1);
}

// Workers Builds also builds every pull-request branch (as a preview version
// that is never deployed). Those must not fail on this guard: a release-please
// PR bumps the version before its release exists, which is exactly what the
// guard rejects. Only `main` deploys, so only `main` is checked. Outside
// Workers Builds (`WORKERS_CI_BRANCH` unset, e.g. locally) it always runs.
const PRODUCTION_BRANCH = "main";
const ciBranch = process.env.WORKERS_CI_BRANCH;
if (process.argv.includes("--production-only") && ciBranch && ciBranch !== PRODUCTION_BRANCH) {
  console.log(
    `${TAG} skipped — preview build of branch "${ciBranch}", only ${PRODUCTION_BRANCH} deploys.`,
  );
  process.exit(0);
}

const rootVersion = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8")).version;
const version = arg("version") ?? rootVersion;

// Only the downloadable channels are release assets. A package-manager channel
// (the AUR command) is a string the page renders, with nothing on the release to
// compare it against — including it here would fail every check.
const fileNames = (os, v) =>
  getChannelsForOs(os, v)
    .filter((c) => c.kind === "file")
    .map((c) => c.filename);

// 1 — the two catalogues must describe the same files. Compared with the
// version token folded out, so a `--version` drill doesn't read as a mismatch.
const normalise = (names, v) => names.map((n) => n.replace(`recrest-v${v}-`, "recrest-v<V>-"));
for (const os of PLATFORMS) {
  const fromPage = normalise(fileNames(os, version), version);
  const fromSpec = normalise([...EXPECTED_DOWNLOAD_ASSETS[os]], EXPECTED_APP_VERSION);
  if (fromPage.join("\n") !== fromSpec.join("\n")) {
    fail(
      `the ${os} asset list of landingpage/src/lib/downloadUrl.ts and of ` +
        `tests/src/helpers/constants.ts disagree.\n` +
        `  page: ${fromPage.join(", ")}\n` +
        `  spec: ${fromSpec.join(", ")}`,
      "Both are hard-coded on purpose (see EXPECTED_DOWNLOAD_ASSETS). Fix whichever one is wrong —\n" +
        "do not make the spec import the page, that would compare the page against itself.",
    );
  }
}

const expected = PLATFORMS.flatMap((os) => fileNames(os, version));

// The checks below assume the page links the release tagged `v<version>`. If
// the URL shape ever changes, this guard must change with it rather than keep
// asserting something unrelated.
const tag = `v${version}`;
const sampleUrl = buildDownloadUrl(REPO_URL, version, expected[0]);
if (sampleUrl !== `${REPO_URL}/releases/download/${tag}/${expected[0]}`) {
  fail(
    `buildDownloadUrl no longer produces a tag-pinned /releases/download/${tag}/ URL (got ${sampleUrl}).`,
    "This guard verifies the release of that tag; a different URL shape needs a different check.",
  );
}

// 2 — ask the download URLs themselves, not the GitHub API: anonymous API calls
// share a quota of 60 per hour and IP address, and Cloudflare's build machines
// share theirs with everybody else's builds. GitHub redirects a published file
// to its storage (302) and answers 404 for everything a visitor cannot get.
const ATTEMPTS = 3;
const TIMEOUT_MS = 10_000;

async function statusOf(url) {
  let result;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, {
        method: "HEAD",
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.status === 302 || res.status === 404) return res.status;
      result = `HTTP ${res.status}`;
    } catch (error) {
      result = String(error);
    }
  }
  return result;
}

const results = await Promise.all(
  expected.map(async (name) => ({
    name,
    status: await statusOf(buildDownloadUrl(REPO_URL, version, name)),
  })),
);

const unclear = results.filter(({ status }) => status !== 302 && status !== 404);
if (unclear.length > 0) {
  fail(
    `GitHub gave no clear answer for ${unclear.length} of the ${expected.length} download links:\n` +
      unclear.map(({ name, status }) => `  - ${name} (${status})`).join("\n"),
    "Probably a temporary problem at GitHub. Retry the build.",
  );
}

const missing = results.filter(({ status }) => status === 404);
if (missing.length === expected.length) {
  fail(
    `none of the ${expected.length} files of ${tag} can be downloaded — the release does not exist ` +
      "or is still a draft.",
    "This is the release-please window: the version was bumped, but the release for it has not been\n" +
      "published yet. Publish the draft, then retry the latest main build of the `recrest` Worker in\n" +
      "Cloudflare (Workers & Pages → recrest → Deployments / Builds).\n" +
      "Until then the currently deployed page keeps linking the previous release, which is why this\n" +
      "build must not replace it.",
  );
}
// `windows-arm64` is optional for the RELEASE (the windows-11-arm runner's
// availability varies), but not here: the page renders a button for it either
// way, and a button that 404s is a broken page regardless of why.
if (missing.length > 0) {
  fail(
    `${tag} is missing ${missing.length} of the ${expected.length} assets the download page links:\n` +
      missing.map(({ name }) => `  - ${name}`).join("\n"),
    "The download page renders a button per asset, so each missing file is a dead button. Re-run\n" +
      "`release-tauri.yml` for this tag (or attach the assets with `gh release upload`) before deploying.",
  );
}

for (const name of expected) console.log(`${TAG} ✓ ${name}`);
console.log(`${TAG} OK — all ${expected.length} files of ${tag} the page links can be downloaded.`);
