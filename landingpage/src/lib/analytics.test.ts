import { beforeEach, describe, expect, it } from "vitest";

import { ANALYTICS_OPT_OUT_KEY } from "../i18n/locales";
import { ANALYTICS_SCRIPT } from "./analytics";

const beacon = () => document.querySelector("script[data-cf-beacon]");

function runLoader(token?: string) {
  Object.defineProperty(document, "currentScript", {
    configurable: true,
    value: { dataset: { cfToken: token } },
  });
  new Function(ANALYTICS_SCRIPT)();
}

describe("analytics loader", () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = "";
  });

  it("loads the beacon with the site token", () => {
    runLoader("abc");
    expect(beacon()?.getAttribute("data-cf-beacon")).toBe('{"token":"abc"}');
  });

  it("loads nothing after an opt-out", () => {
    localStorage.setItem(ANALYTICS_OPT_OUT_KEY, "1");
    runLoader("abc");
    expect(beacon()).toBeNull();
  });

  it("loads nothing without a token", () => {
    runLoader();
    expect(beacon()).toBeNull();
  });
});
