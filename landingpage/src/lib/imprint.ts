import {
  type EnvRecord,
  IMPRINT_ENV_KEYS,
  type Imprint,
  type ImprintLoadResult,
  loadImprint,
} from "@recrest/shared";

import type { Locale } from "../i18n/locales";

/**
 * Imprint data for the legal pages — **server-side only** (Astro frontmatter),
 * rendered into the prerendered HTML.
 *
 * The company site is the single source: it publishes its provider data as
 * versioned JSON, and every build reads it from there. `VITE_IMPRINT_*`
 * variables override it as a whole (CI and E2E use fixed test values, forks
 * their own data), so a build that sets them needs no network.
 */
export const LEGAL_DATA_URL = "https://soft-ventures.com/legal/v1.json";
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

async function fetchLegalData(): Promise<unknown> {
  let failure: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const res = await fetch(LEGAL_DATA_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as Json;
      if (data.schemaVersion !== SCHEMA_VERSION) {
        throw new Error(`schemaVersion ${String(data.schemaVersion)}, expected ${SCHEMA_VERSION}`);
      }
      return data;
    } catch (error) {
      failure = error;
    }
  }
  throw new Error(
    `Cannot read the imprint data from ${LEGAL_DATA_URL}: ${String(failure)}. ` +
      "Set the VITE_IMPRINT_* variables (see .env.example) to build without it.",
  );
}

let legalData: Promise<unknown> | undefined;

/**
 * A production build fails without a complete imprint, which keeps the
 * previous deployment live. The dev server shows the "unavailable" note
 * instead, so working offline stays possible.
 */
export async function readImprint(locale: Locale): Promise<ImprintLoadResult> {
  // `process.env` is merged in because Vite only exposes `.env` values through
  // `import.meta.env` during the build.
  const env: EnvRecord = {
    ...(import.meta.env as unknown as EnvRecord),
    ...(process.env as EnvRecord),
  };
  if (Object.values(IMPRINT_ENV_KEYS).some((key) => env[key]?.trim())) return loadImprint(env);

  try {
    legalData ??= fetchLegalData();
    const result = imprintFromLegalData(await legalData, locale);
    if (!result.ok && import.meta.env.PROD) {
      throw new Error(`${LEGAL_DATA_URL} lacks ${result.error.missing.join(", ")}.`);
    }
    return result;
  } catch (error) {
    if (import.meta.env.PROD) throw error;
    console.warn(String(error));
    return { ok: false, error: { kind: "missing-fields", missing: [LEGAL_DATA_URL] } };
  }
}
