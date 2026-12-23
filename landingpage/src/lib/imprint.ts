import { type EnvRecord, type ImprintLoadResult, loadImprint } from "@recrest/shared";

/**
 * Imprint data for the legal pages — **server-side only** (Astro frontmatter).
 *
 * Read at build time from the repo-root `.env` (local) or the
 * `VITE_IMPRINT_*` GitHub Actions secrets (deploy) and rendered straight into
 * the prerendered HTML. `process.env` is merged in because Vite only exposes
 * `.env`-file values through `import.meta.env` during the build.
 */
export function readImprint(): ImprintLoadResult {
  const env: EnvRecord = {
    ...(import.meta.env as unknown as EnvRecord),
    ...(process.env as EnvRecord),
  };
  return loadImprint(env);
}
