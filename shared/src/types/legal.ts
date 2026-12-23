export interface Imprint {
  name: string;
  street: string;
  postalCode: string;
  city: string;
  country: string;
  email: string;
  phone?: string;
  responsiblePerson?: string;
  /** One-line address of `responsiblePerson`, only if it differs from the provider's. */
  responsibleAddress?: string;
  /** Proprietor, shown below the company name. */
  owner?: string;
  addressAddition?: string;
  legalForm?: string;
  /** Register court and number in one line. */
  register?: string;
  vatId?: string;
  businessId?: string;
}

export interface ImprintLoadError {
  kind: "missing-fields";
  missing: string[];
}

export type ImprintLoadResult =
  { ok: true; imprint: Imprint } | { ok: false; error: ImprintLoadError };
