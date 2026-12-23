import { describe, expect, it } from "vitest";

import { imprintFromLegalData } from "./imprint";

const minimal = {
  schemaVersion: 1,
  company: { name: "Musterfirma" },
  address: {
    street: "Musterstraße 1",
    postalCode: "12345",
    city: "Musterstadt",
    country: { de: "Deutschland", en: "Germany" },
  },
  contact: { email: "info@example.com" },
};

describe("imprintFromLegalData", () => {
  it("leaves out every optional value the file omits", () => {
    expect(imprintFromLegalData(minimal, "en")).toEqual({
      ok: true,
      imprint: {
        name: "Musterfirma",
        street: "Musterstraße 1",
        postalCode: "12345",
        city: "Musterstadt",
        country: "Germany",
        email: "info@example.com",
      },
    });
  });

  it("localises the country and maps the optional values", () => {
    const result = imprintFromLegalData(
      {
        ...minimal,
        company: {
          name: "Musterfirma",
          legalForm: "Einzelunternehmen",
          register: { court: "Amtsgericht Musterstadt", number: "HRA 1" },
          tax: { vatId: "DE123456789" },
        },
        owner: { name: "Erika Musterfrau" },
      },
      "de",
    );
    expect(result).toMatchObject({
      ok: true,
      imprint: {
        country: "Deutschland",
        owner: "Erika Musterfrau",
        legalForm: "Einzelunternehmen",
        register: "Amtsgericht Musterstadt, HRA 1",
        vatId: "DE123456789",
      },
    });
  });

  it("names the required values that are missing", () => {
    expect(imprintFromLegalData({ ...minimal, company: undefined, contact: {} }, "en")).toEqual({
      ok: false,
      error: { kind: "missing-fields", missing: ["company.name", "contact.email"] },
    });
    expect(imprintFromLegalData(null, "en").ok).toBe(false);
  });
});
