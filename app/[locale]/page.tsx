import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/JsonLd";
import { SeaHero } from "@/components/SeaHero";
import { LagoonList } from "@/components/home/LagoonList";
import { RegionCards } from "@/components/home/RegionCards";
import { TodaySummary } from "@/components/home/TodaySummary";
import { getAllPlaceData } from "@/lib/data/places-data";
import { pageAlternates, SITE_URL } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: await pageAlternates({ pathname: "/" }) };
}

export default async function HomePage() {
  const t = await getTranslations("Home");
  const data = await getAllPlaceData();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Brisa",
          url: SITE_URL,
          inLanguage: ["pt-BR", "en", "es"],
        }}
      />
      <section className="relative -mt-19 min-h-[660px] overflow-hidden bg-linear-to-b from-hero-top from-0% via-hero-mid via-55% to-hero-bottom pt-19 sm:min-h-[640px]">
        <div className="relative z-[2] mx-auto flex max-w-[1200px] flex-col gap-3.5 px-6 pt-10">
          <h1 className="max-w-[680px] font-display text-[40px] leading-[1.02] font-extrabold tracking-[-0.025em] sm:text-[60px]">
            {t("title")}
          </h1>
          <p className="max-w-[560px] text-[19px] text-[#1e3a4c]">{t("subtitle")}</p>
        </div>
        <SeaHero />
      </section>

      <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-6 py-12">
        <TodaySummary data={data} />
        <RegionCards data={data} />
        <LagoonList data={data} />
      </div>
    </>
  );
}
