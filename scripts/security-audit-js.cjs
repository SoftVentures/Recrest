#!/usr/bin/env node
// JS dependency security gate. Wraps `yarn audit` (yarn 1) with a policy that
// `yarn audit --level` alone cannot express:
//
//   * Runtime dependencies (anything that can end up in the app bundle) fail
//     the gate at ANY severity — the app renders untrusted PR/issue markdown,
//     so even a "low" sanitizer bypass is a real bug for us.
//   * Dev-only dependencies (lint, commit hooks, build tooling) fail at
//     high/critical and only warn below that — they never ship to users.
//   * Accepted risks go into `.github/security/audit-allowlist.json` with a
//     reason and an expiry date. An expired entry fails the gate, so an
//     exception cannot silently outlive its justification.
//
// Used by `.github/workflows/security.yml` (PRs, pushes, weekly schedule and
// as a hard gate in the release workflow) and locally via `yarn security:js`.

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const allowlistPath = path.join(root, ".github", "security", "audit-allowlist.json");
const isCI = Boolean(process.env.GITHUB_ACTIONS);
const DEV_FAIL = new Set(["high", "critical"]);

function annotate(level, msg) {
  if (isCI) process.stdout.write(`::${level}::${msg}\n`);
  else process.stdout.write(`${level.toUpperCase()}: ${msg}\n`);
}

// yarn 1 reports `resolution.dev: false` for nearly everything inside a
// workspace monorepo, so classify ourselves. A path looks like
// `@recrest/app>dompurify` (workspace dep) or `@commitlint/cli>js-yaml` (root
// dep). The first non-workspace segment is the direct dependency; whether it
// is listed under `dependencies` of its owner decides runtime vs. dev. The
// `tests` workspace never ships, so everything under it is dev.
const DEV_ONLY_WORKSPACES = new Set(["@recrest/tests"]);
const manifests = new Map();
for (const dir of [".", "app", "shared", "tests", "landingpage"]) {
  const file = path.join(root, dir, "package.json");
  if (!fs.existsSync(file)) continue;
  const pkg = JSON.parse(fs.readFileSync(file, "utf8"));
  manifests.set(dir === "." ? "<root>" : pkg.name, pkg);
}

function isRuntimePath(depPath) {
  const segs = depPath.split(">");
  let owner = "<root>";
  let direct = segs[0];
  if (manifests.has(segs[0]) && segs.length > 1) {
    owner = segs[0];
    direct = segs[1];
  }
  if (DEV_ONLY_WORKSPACES.has(owner)) return false;
  const pkg = manifests.get(owner) || {};
  return Boolean((pkg.dependencies || {})[direct]);
}

function loadAllowlist() {
  if (!fs.existsSync(allowlistPath)) return [];
  const raw = JSON.parse(fs.readFileSync(allowlistPath, "utf8"));
  return Array.isArray(raw.advisories) ? raw.advisories : [];
}

const res = spawnSync("yarn", ["audit", "--json", "--groups", "dependencies devDependencies"], {
  cwd: root,
  encoding: "utf8",
  maxBuffer: 256 * 1024 * 1024,
  shell: process.platform === "win32",
});
if (res.error) {
  annotate("error", `could not run yarn audit: ${res.error.message}`);
  process.exit(2);
}

const advisories = new Map();
let sawSummary = false;
for (const line of res.stdout.split("\n")) {
  if (!line.trim()) continue;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    continue;
  }
  if (msg.type === "auditSummary") sawSummary = true;
  if (msg.type !== "auditAdvisory") continue;
  const { advisory, resolution } = msg.data;
  const id = advisory.github_advisory_id || String(advisory.id);
  const entry = advisories.get(id) || {
    id,
    cves: advisory.cves || [],
    module: advisory.module_name,
    severity: advisory.severity,
    title: advisory.title,
    patched: advisory.patched_versions,
    url: advisory.url,
    runtime: false,
    paths: new Set(),
  };
  // One runtime path is enough to make the advisory a runtime one.
  if (isRuntimePath(resolution.path)) entry.runtime = true;
  entry.paths.add(resolution.path);
  advisories.set(id, entry);
}

if (!sawSummary) {
  annotate("error", "yarn audit returned no summary — registry unreachable? Failing closed.");
  process.stderr.write(res.stderr || "");
  process.exit(2);
}

const today = new Date().toISOString().slice(0, 10);
const allow = new Map(loadAllowlist().map((a) => [a.id, a]));
let failures = 0;

for (const a of allow.values()) {
  if (!a.expires || a.expires < today) {
    annotate(
      "error",
      `allowlist entry ${a.id} expired on ${a.expires || "(no date)"} — re-evaluate or remove it`,
    );
    failures++;
  }
}

for (const a of advisories.values()) {
  const label = `${a.severity} ${a.module} ${a.id}${a.cves.length ? ` (${a.cves.join(", ")})` : ""}: ${a.title} — fix: ${a.patched} — via ${[...a.paths][0]}`;
  const allowed = allow.get(a.id);
  if (allowed && allowed.expires >= today) {
    annotate("notice", `allowlisted until ${allowed.expires}: ${label} — ${allowed.reason}`);
    continue;
  }
  const blocking = a.runtime || DEV_FAIL.has(a.severity);
  annotate(blocking ? "error" : "warning", `${a.runtime ? "[runtime]" : "[dev]"} ${label}`);
  if (blocking) failures++;
}

process.stdout.write(
  `\n${advisories.size} advisories found, ${failures} blocking (runtime: any severity, dev: high/critical).\n`,
);
process.exit(failures > 0 ? 1 : 0);
