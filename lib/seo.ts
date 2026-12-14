import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { htmlLang, routing, type AppLocale } from "@/i18n/routing";

/** Public address of the site. The domain has not been defined yet. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export type SeoHref =
  | { pathname: "/" | "/praias" | "/lagoas" | "/mapa" | "/como-ler-os-dados" | "/sobre" }
  | { pathname: "/praias/[slug]" | "/lagoas/[slug]"; params: { slug: string } };

/** Full path (with locale) of a page in a given language. */
export function pathFor(href: SeoHref, locale: AppLocale): string {
  const p: string = getPathname({ href, locale });
  return p === `/${locale}/` ? `/${locale}` : p;
}

export function urlFor(href: SeoHref, locale: AppLocale): string {
  return `${SITE_URL}${pathFor(href, locale)}`;
}

/** hreflang across the three languages + x-default (PT) and the canonical URL of the current language. */
export async function pageAlternates(href: SeoHref): Promise<NonNullable<Metadata["alternates"]>> {
  const locale = (await getLocale()) as AppLocale;
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[htmlLang[l]] = urlFor(href, l);
  languages["x-default"] = urlFor(href, routing.defaultLocale);
  return { canonical: urlFor(href, locale), languages };
}
