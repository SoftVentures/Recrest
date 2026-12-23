import { readFile } from "node:fs/promises";

import type { Imprint, ImprintLoadResult } from "@recrest/shared";

import type { Locale } from "../i18n/locales";

/**
 * Imprint data for the legal pages — **server-side only** (Astro frontmatter),
 * rendered into the prerendered HTML.
 *
 * The company site is the single source: it publishes its provider data as
 * versioned JSON, and every build reads it from there. `LEGAL_DATA_URL` points
 * a build at another file with the same structure (forks; tests use a
 * `file:` URL, so they need no network).
 */
export const DEFAULT_LEGAL_DATA_URL = "https://soft-ventures.com/legal/v1.json";

function legalDataUrl(): string {
  // `process.env` first: Vite only exposes `.env` values through `import.meta.env`.
  const value =
    process.env.LEGAL_DATA_URL ?? (import.meta.env as Record<string, unknown>).LEGAL_DATA_URL;
  return typeof value === "string" && value.trim() ? value.trim() : DEFAULT_LEGAL_DATA_URL;
}

const SCHEMA_VERSION = 1;
const ATTEMPTS = 3;
const TIMEOUT_MS = 10_000;

type Json = Record<string, unknown>;

/** Reads a string by path; absent, empty and non-string values are `undefined`. */
function text(data: unknown, path: string): string | undefined {
  const value = path
    .split(".")
    .reduce<unknown>((node, key) => (node as Json | null | undefined)?.[key], data);
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/**
 * Maps the company's legal data onto the imprint. Every field in the file is
 * optional by contract, so the ones Recrest legally needs are checked here.
 */
export function imprintFromLegalData(data: unknown, locale: Locale): ImprintLoadResult {
  const required = {
    name: "company.name",
    street: "address.street",
    postalCode: "address.postalCode",
    city: "address.city",
    country: `address.country.${locale}`,
    email: "contact.email",
  } as const satisfies Partial<Record<keyof Imprint, string>>;
  const optional = {
    phone: "contact.phone",
    owner: "owner.name",
    addressAddition: "address.addition",
    legalForm: "company.legalForm",
    vatId: "company.tax.vatId",
    businessId: "company.tax.businessId",
    responsiblePerson: "contentResponsible.name",
    responsibleAddress: "contentResponsible.address",
  } as const satisfies Partial<Record<keyof Imprint, string>>;

  const missing = Object.values(required).filter((path) => !text(data, path));
  if (missing.length > 0) return { ok: false, error: { kind: "missing-fields", missing } };

  const pick = (paths: Record<string, string>) =>
    Object.fromEntries(
      Object.entries(paths).flatMap(([key, path]) => {
        const value = text(data, path);
        return value ? [[key, value]] : [];
      }),
    );
  const court = text(data, "company.register.court");
  const number = text(data, "company.register.number");
  return {
    ok: true,
    imprint: {
      ...(pick(required) as Pick<Imprint, keyof typeof required>),
      ...pick(optional),
      ...(court && number ? { register: `${court}, ${number}` } : {}),
    },
  };
}

async function load(url: string): Promise<Json> {
  if (url.startsWith("file:")) return JSON.parse(await readFile(new URL(url), "utf8")) as Json;
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as Json;
}

async function readLegalData(url: string): Promise<Json> {
  let failure: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const data = await load(url);
      if (data.schemaVersion !== SCHEMA_VERSION) {
        throw new Error(`schemaVersion ${String(data.schemaVersion)}, expected ${SCHEMA_VERSION}`);
      }
      return data;
    } catch (error) {
      failure = error;
    }
  }
  throw new Error(`Cannot read the imprint data from ${url}: ${String(failure)}`);
}

let legalData: Promise<Json> | undefined;

/**
 * A production build fails without a complete imprint, which keeps the
 * previous deployment live. The dev server shows the "unavailable" note
 * instead, so working offline stays possible.
 */
export async function readImprint(locale: Locale): Promise<ImprintLoadResult> {
  const url = legalDataUrl();
  try {
    legalData ??= readLegalData(url);
    const result = imprintFromLegalData(await legalData, locale);
    if (!result.ok && import.meta.env.PROD) {
      throw new Error(`${url} lacks ${result.error.missing.join(", ")}.`);
    }
    return result;
  } catch (error) {
    if (import.meta.env.PROD) throw error;
    console.warn(String(error));
    return { ok: false, error: { kind: "missing-fields", missing: [url] } };
  }
}
