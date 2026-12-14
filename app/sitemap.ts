import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { places } from "@/lib/places";
import { htmlLang } from "@/i18n/routing";
import { urlFor, type SeoHref } from "@/lib/seo";

const STATIC: SeoHref[] = [
  { pathname: "/" },
  { pathname: "/praias" },
  { pathname: "/lagoas" },
  { pathname: "/como-ler-os-dados" },
  { pathname: "/sobre" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const hrefs: SeoHref[] = [
    ...STATIC,
    ...places.map((p): SeoHref =>
      p.kind === "lagoon"
        ? { pathname: "/lagoas/[slug]", params: { slug: p.slug } }
        : { pathname: "/praias/[slug]", params: { slug: p.slug } },
    ),
  ];
  return hrefs.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: urlFor(href, locale),
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [htmlLang[l], urlFor(href, l)])),
      },
    })),
  );
}
