import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AllPlaceData } from "@/lib/data/places-data";
import { cardSurface, darkPill, sectionTitle } from "../styles";
import { WaterStatusBadge } from "../WaterBadge";

/** The lagoons, each with its water status and the count of points by status. */
export async function LagoonList({ data }: { data: AllPlaceData }) {
  const t = await getTranslations("Home");
  const c = await getTranslations("Card");
  const r = await getTranslations("Region");
  const lagoons = data.items.filter((i) => i.place.kind === "lagoon");
  return (
    <section aria-labelledby="lagoas" className="flex flex-col gap-4">
      <h2 id="lagoas" className={sectionTitle}>
        {t("lagoonsTitle")}
      </h2>
      {lagoons.map(({ place, water }) => (
        <article
          key={place.slug}
          className={`flex flex-wrap items-center justify-between gap-4 p-[22px] ${cardSurface}`}
        >
          <div className="flex flex-col gap-2">
            <h3 className="font-display text-[22px] font-extrabold">{place.name}</h3>
            <div className="text-sm text-slate-500">{r(place.region)}</div>
            {water ? (
              <>
                <WaterStatusBadge water={water} />
                <ul className="m-0 flex list-none flex-wrap gap-x-4 p-0 text-sm num">
                  <li className="text-good-fg">✓ {t("legendGood", { n: water.good })}</li>
                  <li className="text-bad-fg">✕ {t("legendPoor", { n: water.poor })}</li>
                  <li className="text-neutral-fg">
                    – {t("legendNone", { n: water.total - water.good - water.poor })}
                  </li>
                </ul>
              </>
            ) : null}
          </div>
          <Link href={{ pathname: "/lagoas/[slug]", params: { slug: place.slug } }} className={darkPill}>
            {c("seeLagoon")}
            <span className="sr-only">: {place.name}</span>
          </Link>
        </article>
      ))}
    </section>
  );
}
