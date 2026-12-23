import { getImage } from "astro:assets";

import deDark from "../assets/demo/de-dark.png";
import deLight from "../assets/demo/de-light.png";
import enDark from "../assets/demo/en-dark.png";
import enLight from "../assets/demo/en-light.png";
import type { DemoPoster, DemoPosters } from "../components/HeroDemo";
import type { Locale } from "../i18n/locales";

/**
 * Still images of the live demo, shown until a visitor starts it. Screenshots
 * of the demo itself: refresh them with `yarn capture:demo-posters` when the
 * dashboard changes visibly.
 */
const SOURCES = {
  en: { light: enLight, dark: enDark },
  de: { light: deLight, dark: deDark },
} satisfies Record<Locale, Record<keyof DemoPosters, ImageMetadata>>;

/** Phone to retina desktop; the sources are 2560px wide. */
const WIDTHS = [480, 768, 1024, 1440, 2048, 2560];

async function poster(source: ImageMetadata): Promise<DemoPoster> {
  const image = await getImage({ src: source, format: "webp", quality: 80, widths: WIDTHS });
  return { src: image.src, srcSet: image.srcSet.attribute };
}

/** **Build time only** — the images end up content-hashed under `/_astro/`. */
export async function getDemoPosters(locale: Locale): Promise<DemoPosters> {
  const { light, dark } = SOURCES[locale];
  return { light: await poster(light), dark: await poster(dark) };
}
