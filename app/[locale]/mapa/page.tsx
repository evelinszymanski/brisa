import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PlacesMapLoader } from "@/components/PlacesMapLoader";
import { Link } from "@/i18n/navigation";
import { getAllPlaceData } from "@/lib/data/places-data";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Map");
  return {
    alternates: await pageAlternates({ pathname: "/mapa" }),
    title: t("title"),
    description: t("intro"),
  };
}

export default async function MapPage() {
  const t = await getTranslations("Map");
  const w = await getTranslations("Water");
  const { items } = await getAllPlaceData();
  const places = items.map((i) => ({
    slug: i.place.slug,
    kind: i.place.kind,
    name: i.place.name,
    lat: i.place.center[0],
    lon: i.place.center[1],
    level: i.water?.level ?? ("none" as const),
  }));
  const label = (l: string) =>
    l === "good" ? w("good") : l === "poor" ? w("poor") : l === "partial" ? t("partial") : w("none");

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 pt-4 pb-12">
      <h1 className="font-display text-4xl leading-none font-extrabold sm:text-5xl">{t("title")}</h1>
      <p className="max-w-2xl text-[17px]">{t("intro")}</p>
      <PlacesMapLoader places={places} />
      <p className="text-[13px] text-slate-500">{t("attribution")}</p>
      <section aria-labelledby="lista" className="flex flex-col gap-2">
        <h2 id="lista" className="font-display text-2xl font-extrabold">
          {t("listTitle")}
        </h2>
        <ul className="grid list-none grid-cols-1 gap-x-6 gap-y-1 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {places.map((p) => (
            <li key={p.slug}>
              <Link
                href={
                  p.kind === "lagoon"
                    ? { pathname: "/lagoas/[slug]", params: { slug: p.slug } }
                    : { pathname: "/praias/[slug]", params: { slug: p.slug } }
                }
                className="inline-flex min-h-11 items-center"
              >
                {p.name}: {label(p.level)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
