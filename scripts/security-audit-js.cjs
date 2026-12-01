#!/usr/bin/env node
// JS dependency security gate. Reads every package in yarn.lock, looks it up
// in OSV (https://osv.dev, which carries the GitHub Advisory Database that
// Dependabot alerts come from) and applies a policy that no off-the-shelf
// audit command expresses:
//
//   * Runtime dependencies (anything reachable from the `dependencies` of a
//     shipping workspace — app bundle, shared, landingpage) fail the gate at
//     ANY severity. The app renders untrusted PR/issue markdown, so even a
//     "low" sanitizer bypass is a real bug for us.
//   * Dev-only dependencies (lint, test, build tooling) fail at high/critical
//     and only warn below that — they never ship to users.
//   * Accepted risks go into `.github/security/audit-allowlist.json` with a
//     reason and an expiry date. An expired entry fails the gate, so an
//     exception cannot silently outlive its justification.
//
// Why not `yarn audit`: yarn 1 asks npm's legacy bulk-audit endpoint, which
// misses most of the advisory database. On 2026-11-30 it reported 0 findings
// for a lockfile with 115 open Dependabot alerts (2 critical, 41 high).
//
// Nothing is installed or executed from the packages under audit — the
// lockfile is parsed as text. Network or API failures fail closed.
//
// Used by `.github/workflows/security.yml` (PRs, pushes, weekly schedule and
// as a hard gate in the release workflow) and locally via `yarn security:js`.

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const allowlistPath = path.join(root, ".github", "security", "audit-allowlist.json");
const isCI = Boolean(process.env.GITHUB_ACTIONS);
const OSV = "https://api.osv.dev/v1";
const BATCH_SIZE = 500;
const DEV_FAIL = new Set(["critical", "high"]);
// The `tests` workspace never ships; the root manifest only holds tooling.
const SHIPPING_WORKSPACES = ["app", "shared", "landingpage"];

function annotate(level, msg) {
  if (isCI) process.stdout.write(`::${level}::${msg}\n`);
  else process.stdout.write(`${level.toUpperCase()}: ${msg}\n`);
}

function fail(msg) {
  annotate("error", `${msg} — failing closed.`);
  process.exit(2);
}

// "name@range" → [name, range]; the name may itself start with "@".
function splitSpec(spec) {
  const at = spec.indexOf("@", 1);
  return [spec.slice(0, at), spec.slice(at + 1)];
}

// Minimal yarn v1 lockfile parser: spec → { name, version, deps }.
// `alias@npm:real@^1` entries resolve to the real package name.
function parseLockfile(text) {
  const entries = new Map();
  let cur = null;
  let inDeps = false;
  for (const line of text.split("\n")) {
    if (!line.trim() || line.startsWith("#")) continue;
    if (!line.startsWith(" ")) {
      cur = { name: null, version: null, deps: {} };
      inDeps = false;
      for (const raw of line.replace(/:$/, "").split(", ")) {
        const spec = raw.replace(/^"|"$/g, "");
        const [name, range] = splitSpec(spec);
        cur.name = range.startsWith("npm:") ? splitSpec(range.slice(4))[0] : name;
        entries.set(spec, cur);
      }
      continue;
    }
    const t = line.trim();
    if (line.startsWith("    ") && inDeps) {
      const m = t.match(/^"?([^"\s]+)"?\s+"?([^"]+)"?$/);
      if (m) cur.deps[m[1]] = m[2];
      continue;
    }
    inDeps = t === "dependencies:" || t === "optionalDependencies:";
    const v = t.match(/^version "(.+)"$/);
    if (v) cur.version = v[1];
  }
  return entries;
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

const lockfile = path.join(root, "yarn.lock");
if (!fs.existsSync(lockfile)) fail("yarn.lock not found");
const entries = parseLockfile(fs.readFileSync(lockfile, "utf8"));

// name@version of everything reachable from a shipping workspace.
const runtime = new Set();
function walk(spec) {
  const e = entries.get(spec);
  if (!e) return;
  const id = `${e.name}@${e.version}`;
  if (runtime.has(id)) return;
  runtime.add(id);
  for (const [dep, range] of Object.entries(e.deps)) walk(`${dep}@${range}`);
}
for (const ws of SHIPPING_WORKSPACES) {
  const file = path.join(root, ws, "package.json");
  if (!fs.existsSync(file)) continue;
  for (const [dep, range] of Object.entries(readJson(file).dependencies || {})) {
    if (!dep.startsWith("@recrest/")) walk(`${dep}@${range}`);
  }
}

const packages = new Map(); // "name@version" → { name, version }
for (const e of entries.values()) {
  if (e.name && e.version)
    packages.set(`${e.name}@${e.version}`, { name: e.name, version: e.version });
}

async function post(url, body) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) return res.json();
      if (attempt >= 3 || res.status < 500) fail(`OSV ${url} answered HTTP ${res.status}`);
    } catch (err) {
      if (attempt >= 3) fail(`OSV unreachable (${err.message})`);
    }
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
}

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url);
      if (res.ok) return res.json();
      if (attempt >= 3 || res.status < 500) fail(`OSV ${url} answered HTTP ${res.status}`);
    } catch (err) {
      if (attempt >= 3) fail(`OSV unreachable (${err.message})`);
    }
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
}

function severityOf(vuln) {
  if (vuln.id.startsWith("MAL-")) return "critical"; // malicious package
  const s = String(vuln.database_specific?.severity || "").toLowerCase();
  if (s === "moderate") return "medium";
  if (["critical", "high", "medium", "low"].includes(s)) return s;
  return "high"; // unrated: treat as blocking rather than guess low
}

function fixedIn(vuln, name) {
  const fixes = [];
  for (const a of vuln.affected || []) {
    if (a.package?.ecosystem !== "npm" || a.package?.name !== name) continue;
    for (const r of a.ranges || [])
      for (const ev of r.events || []) if (ev.fixed) fixes.push(ev.fixed);
  }
  return fixes.length ? fixes.join(" / ") : "none";
}

async function main() {
  // 1. Which OSV ids affect which name@version.
  const list = [...packages.values()];
  const hits = new Map(); // vuln id → Set("name@version")
  for (let i = 0; i < list.length; i += BATCH_SIZE) {
    const chunk = list.slice(i, i + BATCH_SIZE);
    let queries = chunk.map((p) => ({
      package: { name: p.name, ecosystem: "npm" },
      version: p.version,
    }));
    let owners = chunk;
    while (queries.length) {
      const { results } = await post(`${OSV}/querybatch`, { queries });
      if (!Array.isArray(results) || results.length !== queries.length)
        fail("OSV returned a malformed batch");
      const next = [];
      const nextOwners = [];
      results.forEach((r, j) => {
        for (const v of r.vulns || []) {
          if (!hits.has(v.id)) hits.set(v.id, new Set());
          hits.get(v.id).add(`${owners[j].name}@${owners[j].version}`);
        }
        if (r.next_page_token) {
          next.push({ ...queries[j], page_token: r.next_page_token });
          nextOwners.push(owners[j]);
        }
      });
      queries = next;
      owners = nextOwners;
    }
  }

  // 2. Details (severity, aliases, fix) per advisory.
  const ids = [...hits.keys()];
  const details = new Map();
  for (let i = 0; i < ids.length; i += 10) {
    const batch = ids.slice(i, i + 10);
    const vulns = await Promise.all(
      batch.map((id) => get(`${OSV}/vulns/${encodeURIComponent(id)}`)),
    );
    vulns.forEach((v, j) => details.set(batch[j], v));
  }

  const today = new Date().toISOString().slice(0, 10);
  const allow = new Map();
  if (fs.existsSync(allowlistPath)) {
    for (const a of readJson(allowlistPath).advisories || []) allow.set(a.id, a);
  }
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

  let reported = 0;
  for (const [id, affected] of hits) {
    const v = details.get(id);
    if (v.withdrawn) continue;
    reported++;
    const keys = [id, ...(v.aliases || [])];
    const allowed = keys.map((k) => allow.get(k)).find(Boolean);
    const sev = severityOf(v);
    const pkgs = [...affected].sort();
    const isRuntime = pkgs.some((p) => runtime.has(p));
    const name = pkgs[0].slice(0, pkgs[0].lastIndexOf("@"));
    const cves = (v.aliases || []).filter((x) => x.startsWith("CVE-"));
    const label = `${sev} ${id}${cves.length ? ` (${cves.join(", ")})` : ""} in ${pkgs.join(", ")}: ${v.summary || "(no summary)"} — fixed in: ${fixedIn(v, name)}`;
    if (allowed && allowed.expires >= today) {
      annotate("notice", `allowlisted until ${allowed.expires}: ${label} — ${allowed.reason}`);
      continue;
    }
    const blocking = isRuntime || DEV_FAIL.has(sev);
    annotate(blocking ? "error" : "warning", `${isRuntime ? "[runtime]" : "[dev]"} ${label}`);
    if (blocking) failures++;
  }

  process.stdout.write(
    `\n${packages.size} packages checked against OSV, ${reported} advisories, ${failures} blocking (runtime: any severity, dev: high/critical).\n`,
  );
  process.exit(failures > 0 ? 1 : 0);
}

main().catch((err) => fail(`unexpected error: ${err.stack || err}`));
