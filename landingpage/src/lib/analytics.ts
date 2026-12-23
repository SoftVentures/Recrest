import { ANALYTICS_OPT_OUT_KEY } from "../i18n/locales";

/**
 * Cloudflare Web Analytics (cookieless) — **server-side only**.
 *
 * The site token is a Cloudflare build variable, named like the one on the
 * company site. Without it nothing is loaded, and the privacy policy describes
 * no analytics: the policy always matches what the build actually ships.
 */
const TOKEN_ENV_KEY = "CLOUDFLARE_WEB_ANALYTICS_TOKEN";

const env = { ...(import.meta.env as Record<string, unknown>), ...process.env };
const raw = env[TOKEN_ENV_KEY];
export const ANALYTICS_TOKEN = typeof raw === "string" && raw.trim() ? raw.trim() : null;

if (!ANALYTICS_TOKEN && process.env.WORKERS_CI_BRANCH === "main") {
  console.warn(`${TOKEN_ENV_KEY} is not set: this deployment ships without web analytics.`);
}

/**
 * Inline loader. Reads the token from its own `data-cf-token` attribute and
 * does not contact Cloudflare's analytics at all once a visitor has opted out.
 */
export const ANALYTICS_SCRIPT = `(function (token) {
  var optedOut = false;
  try {
    optedOut = localStorage.getItem(${JSON.stringify(ANALYTICS_OPT_OUT_KEY)}) === "1";
  } catch (e) {
    void e;
  }
  if (optedOut || !token) return;
  var script = document.createElement("script");
  script.defer = true;
  script.src = "https://static.cloudflareinsights.com/beacon.min.js";
  script.setAttribute("data-cf-beacon", JSON.stringify({ token: token }));
  document.body.appendChild(script);
})(document.currentScript && document.currentScript.dataset.cfToken);`;
