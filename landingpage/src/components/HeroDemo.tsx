import { useEffect, useRef, useState } from "react";

import { useTranslation } from "react-i18next";

import { DEMO_VIEWPORT, DemoBridgeMessageType } from "@recrest/shared";

import { useDemoScale } from "../hooks/useDemoScale";
import { type Theme, useDocumentTheme } from "../hooks/useDocumentTheme";
import { type Os, useOsDetect } from "../hooks/useOsDetect";
import { useParallax } from "../hooks/useParallax";
import { useLocale } from "../i18n/react";
import { buildDemoUrl, toDemoLocale } from "../lib/demoUrl";
import { BrandMark, ExternalLinkIcon } from "./icons";

/* ─── Window controls — Windows 11 style ─────────────── */
function WindowsControls() {
  return (
    <div className="demo-winctrls" aria-hidden>
      <span className="demo-winctrl">
        <svg width={10} height={10} viewBox="0 0 10 10">
          <line x1={0} y1={5.5} x2={10} y2={5.5} stroke="currentColor" strokeWidth={1} />
        </svg>
      </span>
      <span className="demo-winctrl">
        <svg width={10} height={10} viewBox="0 0 10 10">
          <rect x={0.5} y={0.5} width={9} height={9} fill="none" stroke="currentColor" />
        </svg>
      </span>
      <span className="demo-winctrl demo-winctrl-close">
        <svg width={10} height={10} viewBox="0 0 10 10">
          <line x1={0} y1={0} x2={10} y2={10} stroke="currentColor" strokeWidth={1} />
          <line x1={10} y1={0} x2={0} y2={10} stroke="currentColor" strokeWidth={1} />
        </svg>
      </span>
    </div>
  );
}

/* ─── Window controls — macOS traffic lights ─────────── */
function MacTrafficLights() {
  return (
    <div className="demo-macctrls" aria-hidden>
      <span className="demo-mac-light close" />
      <span className="demo-mac-light min" />
      <span className="demo-mac-light max" />
    </div>
  );
}

/* ─── Window controls — GNOME/libadwaita close pill ──── */
function GnomeClose() {
  return (
    <div className="demo-gnomectrls" aria-hidden>
      <span className="demo-gnome-close">
        <svg width={10} height={10} viewBox="0 0 10 10">
          <path d="M2.5 2.5l5 5M7.5 2.5l-5 5" stroke="currentColor" strokeWidth={1.4} />
        </svg>
      </span>
    </div>
  );
}

/** Which chrome variant to render in the demo. "unknown" falls back to Win11. */
function chromeForOs(os: Os): "mac" | "win" | "linux" {
  if (os === "macos") return "mac";
  if (os === "linux") return "linux";
  return "win";
}

/** One still image of the demo per theme, prepared at build time. */
export interface DemoPoster {
  src: string;
  srcSet: string;
}
export type DemoPosters = Record<Theme, DemoPoster>;

interface HeroDemoProps {
  posters: DemoPosters;
}

/** `.hero-screenshot`: 96vw minus its padding, capped at 1440px. */
const POSTER_SIZES = "(min-width: 1500px) 1390px, 93vw";
const THEMES: Theme[] = ["light", "dark"];

/**
 * How long after the iframe's `load` event the still image is dropped even
 * without a READY message (`yarn dev:web` is a dev build and sends none).
 */
const READY_FALLBACK_MS = 1500;

/* ─── Main component ─────────────────────────────────── */
export function HeroDemo({ posters }: HeroDemoProps) {
  const { t } = useTranslation();
  const locale = useLocale();

  const frameRef = useRef<HTMLDivElement>(null);
  useParallax(frameRef);

  const chrome = chromeForOs(useOsDetect());
  const theme = useDocumentTheme();

  const liveRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const scale = useDemoScale(liveRef, DEMO_VIEWPORT.width);

  const demoUrl = buildDemoUrl({
    base: import.meta.env.BASE_URL,
    dev: import.meta.env.DEV,
    theme,
    locale: toDemoLocale(locale),
  });

  // The demo is the whole app (over 1 MB of JavaScript), so it only boots when
  // the visitor asks for it; until then a still image stands in. The src is
  // fixed at that moment: later theme toggles arrive via postMessage, so the
  // demo never reloads. The locale is part of the page URL.
  const [startedUrl, setStartedUrl] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!startedUrl) return;
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if ((event.data as { type?: unknown } | null)?.type === DemoBridgeMessageType.READY) {
        setReady(true);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [startedUrl]);

  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => setReady(true), READY_FALLBACK_MS);
    return () => clearTimeout(timer);
  }, [loaded]);

  // Also runs on `ready`, for a toggle clicked while the demo was booting.
  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: DemoBridgeMessageType.SET_THEME, value: theme },
      "*",
    );
  }, [theme, ready]);

  return (
    <div className="hero-screenshot">
      <div className="screenshot-frame demo-frame" ref={frameRef}>
        {/* ─── Titlebar — OS-specific chrome (unchanged) ──── */}
        <div className={`demo-titlebar demo-titlebar-${chrome}`}>
          {chrome === "mac" && <MacTrafficLights />}
          <div className="demo-titlebar-left">
            <div className="demo-titlebar-icon">
              <BrandMark />
            </div>
            <span>Recrest</span>
            <span className="demo-titlebar-version">v{__APP_VERSION__}</span>
          </div>
          <a
            className="demo-titlebar-open"
            href={demoUrl}
            target="_blank"
            rel="noreferrer noopener"
          >
            <ExternalLinkIcon />
            {t("hero.demo.openExternal")}
          </a>
          {chrome === "win" && <WindowsControls />}
          {chrome === "linux" && <GnomeClose />}
        </div>

        {/* ─── Live demo — the real web app, seeded ───────── */}
        <div className={`demo-live${ready ? " ready" : ""}`} ref={liveRef}>
          {/* CSS shows the one matching `data-theme`; the hidden one is lazy
              and therefore never downloaded. */}
          {!ready &&
            THEMES.map((name) => (
              <img
                key={name}
                className={`demo-live-poster demo-live-poster-${name}`}
                src={posters[name].src}
                srcSet={posters[name].srcSet}
                sizes={POSTER_SIZES}
                width={DEMO_VIEWPORT.width}
                height={DEMO_VIEWPORT.height}
                alt={t("hero.demo.posterAlt")}
                loading="lazy"
                decoding="async"
              />
            ))}
          {startedUrl && (
            <iframe
              ref={iframeRef}
              className="demo-live-frame"
              src={startedUrl}
              title={t("hero.demo.title")}
              width={DEMO_VIEWPORT.width}
              height={DEMO_VIEWPORT.height}
              onLoad={() => setLoaded(true)}
              style={{ transform: `scale(${scale})` }}
            />
          )}
          {startedUrl && !ready && (
            <div className="demo-live-overlay" role="status">
              <span className="demo-live-card">
                <span className="demo-live-spinner" aria-hidden="true" />
                <span className="demo-live-hint">{t("hero.demo.loading")}</span>
              </span>
            </div>
          )}
          {!startedUrl && (
            <button
              type="button"
              className="demo-live-overlay"
              onClick={() => setStartedUrl(demoUrl)}
            >
              <span className="demo-live-card">
                <span className="demo-live-play" aria-hidden="true">
                  ▶
                </span>
                <span className="demo-live-cta">{t("hero.demo.cta")}</span>
                <span className="demo-live-hint">{t("hero.demo.hint")}</span>
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
