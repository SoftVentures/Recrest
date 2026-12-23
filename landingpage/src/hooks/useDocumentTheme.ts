import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

/** Theme the inline head script stamped on <html> (`light` on the server). */
export function readDocumentTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

/**
 * Live view of the `data-theme` attribute on <html> (written by the head
 * script and `ThemeToggle`). Starts at `light` so the prerendered HTML and the
 * first client render agree, then syncs to the real value after hydration.
 */
export function useDocumentTheme(): Theme {
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    setTheme(readDocumentTheme());
    const observer = new MutationObserver(() => setTheme(readDocumentTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);
  return theme;
}
