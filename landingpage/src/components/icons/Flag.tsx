import type { Locale } from "../../i18n/locales";

/**
 * Inline flags for the language switcher. Replaces `react-country-flag`,
 * whose SVG mode loaded every flag from a third-party CDN (jsDelivr) — an
 * external request carrying the visitor's IP, which the privacy policy rules
 * out. Two flags do not need a library.
 */
export function Flag({ locale }: { locale: Locale }) {
  const common = {
    width: 18,
    height: 14,
    viewBox: "0 0 18 14",
    "aria-hidden": true,
    className: "lang-flag",
  } as const;

  if (locale === "de") {
    return (
      <svg {...common}>
        <rect width={18} height={4.67} y={0} fill="#000" />
        <rect width={18} height={4.67} y={4.67} fill="#DD0000" />
        <rect width={18} height={4.67} y={9.33} fill="#FFCE00" />
      </svg>
    );
  }

  // Simplified Stars and Stripes: 7 stripes + canton, legible at 18×14.
  return (
    <svg {...common}>
      <rect width={18} height={14} fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((y) => (
        <rect key={y} width={18} height={1} y={y} fill="#B22234" />
      ))}
      <rect width={8} height={7} fill="#3C3B6E" />
    </svg>
  );
}
