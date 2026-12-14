import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AllPlaceData } from "@/lib/data/places-data";
import { regionLevel, summarizeRegions } from "@/lib/domain/home";
import { cardColumn, darkPill, sectionTitle } from "../styles";
import { WaterBadge } from "../WaterBadge";

/** Beaches grouped by region of the island, each with a one-line water status. */
export async function RegionCards({ data }: { data: AllPlaceData }) {
  const t = await getTranslations("Home");
  const r = await getTranslations("Region");
  return (
    <section aria-labelledby="praias" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 id="praias" className={sectionTitle}>
            {t("regionsTitle")}
          </h2>
          <p className="text-[15px] text-slate-500">{t("regionsSub")}</p>
        </div>
        <Link href="/praias" className={darkPill}>
          {t("seeAll")}
        </Link>
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-[18px] p-0">
        {summarizeRegions(data.items).map((reg) => (
          <li key={reg.region} className={cardColumn}>
            <div className="flex flex-col gap-1">
              <h3 className="font-display text-[22px] leading-[1.15] font-extrabold">{r(reg.region)}</h3>
              <div className="text-sm text-slate-500 num">{t("regionCount", { count: reg.count })}</div>
            </div>
            {data.waterOk ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <WaterBadge
                  level={regionLevel(reg)}
                  label={t("regionHead", { good: reg.good, count: reg.count })}
                />
                {reg.none > 0 ? (
                  <p className="text-sm text-neutral-fg num">– {t("regionNone", { n: reg.none })}</p>
                ) : null}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
