import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getAllPlaceData, type PlaceData } from "@/lib/data/places-data";
import { FavoriteButton } from "./FavoriteButton";
import { JsonLd } from "./JsonLd";
import { pathFor, SITE_URL } from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";
import { OpenMeteoCredit } from "./OpenMeteoCredit";
import { PointsSection } from "./points/PointsSection";
import { HoursStrip } from "./conditions/HoursStrip";
import { SeaWindSection } from "./conditions/SeaWindSection";
import { StatTiles } from "./conditions/StatTiles";
import { SunSection } from "./conditions/SunSection";

/** Page for a beach or a lagoon (a lagoon has no waves or offshore/onshore label). */
export async function PlacePage({ slug, kind }: { slug: string; kind: "beach" | "lagoon" }) {
  const { items, today } = await getAllPlaceData();
  const data: PlaceData | undefined = items.find((i) => i.place.slug === slug && i.place.kind === kind);
  if (!data) return null;

  const p = await getTranslations("Place");
  const r = await getTranslations("Region");
  const rain = await getTranslations("Rain");
  const sea = await getTranslations("Sea");
  const home = await getTranslations("Home");
  const nav = await getTranslations("Nav");
  const locale = await getLocale();
  const f = await getFormatter();
  const { place, conditions } = data;
  const rainText = conditions?.rain
    ? conditions.rain.maxMmPerH > 0
      ? rain("last24h", { mm: f.number(conditions.rain.maxMmPerH, { maximumFractionDigits: 1 }) })
      : rain("none")
    : null;

  const url = `${SITE_URL}${pathFor({ pathname: kind === "lagoon" ? "/lagoas/[slug]" : "/praias/[slug]", params: { slug } }, locale as AppLocale)}`;
  const listUrl = `${SITE_URL}${pathFor({ pathname: kind === "lagoon" ? "/lagoas" : "/praias" }, locale as AppLocale)}`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": kind === "lagoon" ? "LakeBodyOfWater" : "Beach",
      name: place.name,
      url,
      geo: { "@type": "GeoCoordinates", latitude: place.center[0], longitude: place.center[1] },
      containedInPlace: { "@type": "City", name: "Florianópolis" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Brisa",
          item: `${SITE_URL}${pathFor({ pathname: "/" }, locale as AppLocale)}`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: kind === "lagoon" ? nav("lagoons") : nav("beaches"),
          item: listUrl,
        },
        { "@type": "ListItem", position: 3, name: place.name, item: url },
      ],
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pt-2 pb-10 sm:px-6">
      {ld.map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
      <div className="flex items-center justify-between gap-3">
        <Link
          href={kind === "lagoon" ? "/lagoas" : "/praias"}
          aria-label={`${p("back")}: ${kind === "lagoon" ? nav("lagoons") : nav("beaches")}`}
          className="inline-flex min-h-11 items-center font-bold no-underline"
        >
          ‹ {kind === "lagoon" ? nav("lagoons") : nav("beaches")}
        </Link>
        <FavoriteButton slug={place.slug} />
      </div>

      <div>
        <h1 className="font-display text-4xl leading-none font-extrabold sm:text-5xl">{place.name}</h1>
        <p className="mt-1 text-[15px] text-[#3d5566]">
          {r(place.region)}
          {conditions ? ` · ${p("updated", { time: conditions.time.slice(11, 16) })}` : null}
        </p>
      </div>

      <PointsSection data={data} today={today} rainText={rainText} />

      {conditions ? (
        <>
          <SunSection c={conditions} />
          <SeaWindSection c={conditions} kind={kind} />
          {kind === "lagoon" ? <p className="text-[13px] text-slate-500">{sea("lagoonNote")}</p> : null}
          <StatTiles c={conditions} kind={kind} />
          <HoursStrip c={conditions} kind={kind} />
        </>
      ) : (
        <p role="status" className="rounded-2xl border border-sand-200 bg-white p-4 text-[15px]">
          {home("summaryUnavailable")}
        </p>
      )}

      <footer className="flex flex-col gap-1.5 border-t border-sand-200 pt-4 text-[13px] text-slate-500">
        <p>
          {p("sources")} <Link href="/como-ler-os-dados">{nav("howTo")}</Link>
        </p>
        <OpenMeteoCredit />
      </footer>
    </div>
  );
}
