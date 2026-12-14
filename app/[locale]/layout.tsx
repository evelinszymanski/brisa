import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { htmlLang, routing } from "@/i18n/routing";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { MobileMenu } from "@/components/MobileMenu";
import { bricolage, inter } from "../fonts";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Meta");
  return { title: t("title"), description: t("description") };
}

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  // The locale comes from next/root-params (i18n/request.ts); an invalid locale already results in a 404.
  const locale = await getLocale();
  const t = await getTranslations();

  return (
    <html lang={htmlLang[locale]} className={`${inter.variable} ${bricolage.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <a
            href="#conteudo"
            className="absolute -left-[9999px] z-50 rounded-lg bg-ocean-900 px-4 py-3 text-white focus:top-4 focus:left-4"
          >
            {t("Nav.skip")}
          </a>

          {/* fixed height: the home hero slides up under the header (-mt-19) */}
          <header className="relative z-30 mx-auto flex h-19 w-full max-w-[1200px] items-center justify-between gap-4 px-6">
            <Link
              href="/"
              aria-label={t("Nav.home")}
              className="flex items-center gap-2.5 text-ocean-900 no-underline hover:text-ocean-900"
            >
              <svg width="36" height="36" viewBox="0 0 34 34" aria-hidden="true">
                <circle cx="17" cy="17" r="16" fill="#0E6A9E" />
                <path
                  d="M7 19c3.3-3.2 6.7-3.2 10 0s6.7 3.2 10 0"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="23" cy="11" r="3.2" fill="#F6B93B" />
              </svg>
              <span className="hidden font-display text-[26px] font-extrabold min-[380px]:inline">Brisa</span>
            </Link>

            <nav aria-label={t("Nav.label")} className="hidden gap-7 font-semibold md:flex">
              <Link href="/praias" className="text-ocean-900 no-underline">
                {t("Nav.beaches")}
              </Link>
              <Link href="/lagoas" className="text-ocean-900 no-underline">
                {t("Nav.lagoons")}
              </Link>
              <Link href="/mapa" className="text-ocean-900 no-underline">
                {t("Nav.map")}
              </Link>
              <Link href="/como-ler-os-dados" className="text-ocean-900 no-underline">
                {t("Nav.howTo")}
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <MobileMenu />
            </div>
          </header>

          <main id="conteudo" className="flex-1">
            {children}
          </main>

          <footer className="bg-ocean-900 text-[#e6eef3]">
            <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-6 py-6 text-sm leading-relaxed">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <p className="max-w-[820px]">{t("Footer.independent")}</p>
                <p className="font-bold">{t("Footer.emergency")}</p>
              </div>
              <p className="text-[13px] text-[#b9cad5]">
                {t("Footer.sources")}{" "}
                <a
                  href="https://open-meteo.com/"
                  rel="noopener"
                  lang="en"
                  className="text-white underline hover:text-white"
                >
                  Weather data by Open-Meteo.com
                </a>
              </p>
            </div>
          </footer>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
