import { defineRouting } from "next-intl/routing";

/**
 * Languages and translated paths.
 * The folders in app/[locale] use Portuguese names; each language has its own URL.
 * The place slug is the same in all three languages (it is a proper name).
 */
export const routing = defineRouting({
  locales: ["pt", "en", "es"],
  defaultLocale: "pt",
  localePrefix: "always",
  // hreflang is already emitted in the page metadata (lib/seo.ts) using SITE_URL; the Link header would use the request host and conflict with it.
  alternateLinks: false,
  pathnames: {
    "/": "/",
    "/praias": { pt: "/praias", en: "/beaches", es: "/playas" },
    "/praias/[slug]": { pt: "/praias/[slug]", en: "/beaches/[slug]", es: "/playas/[slug]" },
    "/lagoas": { pt: "/lagoas", en: "/lagoons", es: "/lagunas" },
    "/lagoas/[slug]": { pt: "/lagoas/[slug]", en: "/lagoons/[slug]", es: "/lagunas/[slug]" },
    "/mapa": { pt: "/mapa", en: "/map", es: "/mapa" },
    "/como-ler-os-dados": {
      pt: "/como-ler-os-dados",
      en: "/how-to-read-the-data",
      es: "/como-leer-los-datos",
    },
    "/sobre": { pt: "/sobre", en: "/about", es: "/acerca-de" },
  },
});

export type AppLocale = (typeof routing.locales)[number];

/** Value of the <html> `lang` attribute for each URL language. */
export const htmlLang: Record<AppLocale, string> = { pt: "pt-BR", en: "en", es: "es" };
