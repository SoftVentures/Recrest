import { useEffect, useRef, useState } from "react";

import { useTranslation } from "react-i18next";

import { LOCALE_META, LOCALE_STORAGE_KEY, type Locale, SUPPORTED_LOCALES } from "../i18n/locales";
import { useLocale } from "../i18n/react";
import { switchLocalePath } from "../lib/routes";
import { ChevronDownIcon } from "./icons";
import { Flag } from "./icons/Flag";

type LocaleMeta = {
  code: Locale;
  label: string;
};

const LOCALES: LocaleMeta[] = SUPPORTED_LOCALES.map((code) => ({
  code,
  label: LOCALE_META[code].label,
}));

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = LOCALES.find((l) => l.code === locale) ?? LOCALES[0]!;

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Each language is its own URL (`/` vs `/de/`), so switching navigates to the
  // same page in the other locale. The explicit choice is remembered so the
  // first-visit redirect in the head script never overrides it.
  const select = (code: Locale) => {
    setOpen(false);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, code);
    } catch {
      // Storage blocked — the URL still carries the language.
    }
    if (code === locale) return;
    const { pathname, search, hash } = window.location;
    window.location.assign(`${switchLocalePath(pathname, code)}${search}${hash}`);
  };

  return (
    <div className="lang-switcher" ref={containerRef}>
      <button
        type="button"
        className="lang-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t("footer.language")}: ${current.label}`}
        onClick={() => setOpen((o) => !o)}
      >
        <Flag locale={current.code} />
        <span className="lang-label">{current.label}</span>
        <ChevronDownIcon
          style={{
            transition: "transform .15s ease",
            transform: open ? "rotate(180deg)" : "none",
          }}
        />
      </button>

      {open && (
        <ul className="lang-menu" role="listbox" aria-label={t("footer.language")}>
          {LOCALES.map((locale) => {
            const active = locale.code === current.code;
            return (
              <li key={locale.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`lang-option${active ? " active" : ""}`}
                  onClick={() => select(locale.code)}
                >
                  <Flag locale={locale.code} />
                  <span>{locale.label}</span>
                  <span className="lang-code">{locale.code.toUpperCase()}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
