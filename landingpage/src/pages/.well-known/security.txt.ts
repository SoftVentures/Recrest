import type { APIRoute } from "astro";

import { absoluteUrl } from "../../lib/site";

/** security.txt (RFC 9116). Every deploy pushes `Expires` out by another year. */
export const GET: APIRoute = () => {
  const expires = new Date(Date.now() + 364 * 24 * 60 * 60 * 1000);
  expires.setUTCHours(0, 0, 0, 0);
  const body = [
    `Contact: ${__REPO_URL__}/security/advisories/new`,
    `Expires: ${expires.toISOString()}`,
    "Preferred-Languages: en, de",
    `Canonical: ${absoluteUrl("/.well-known/security.txt")}`,
    `Policy: ${__REPO_URL__}/blob/main/SECURITY.md`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
