import { describe, expect, it } from "vitest";

import { contentSecurityPolicy, inlineScriptHashes } from "../../integrations/postbuild.mjs";

describe("content security policy", () => {
  it("hashes each inline script once and skips external scripts and JSON-LD", () => {
    const html =
      '<script>alert(1)</script><SCRIPT>alert(1)</SCRIPT ><script src="/a.js"></script>' +
      '<script type="application/ld+json">{}</script>';
    expect(inlineScriptHashes([html, html])).toEqual([
      "'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI='",
    ]);
  });

  it("never allows arbitrary inline scripts", () => {
    const scripts = contentSecurityPolicy(["<script>a</script>"])
      .split("; ")
      .find((part) => part.startsWith("script-src"));
    expect(scripts).not.toContain("unsafe");
  });
});
