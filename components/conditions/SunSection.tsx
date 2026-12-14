import { getTranslations } from "next-intl/server";
import type { Conditions } from "@/lib/domain/conditions";
import { uvInfo } from "@/lib/domain/sun";
import { UvAdvice } from "../UvAdvice";
import { UvScale } from "../UvScale";
import { conditionCard, conditionHeading, hhmm } from "./shared";

/** Sun: the day's UV peak (same as the home card), current UV, protection (WHO) and heat. */
export async function SunSection({ c }: { c: Conditions }) {
  const t = await getTranslations("Sun");
  const exHeat = await getTranslations("Explain.heat");
  const bandName = {
    low: t("low"),
    moderate: t("moderate"),
    high: t("high"),
    veryHigh: t("veryHigh"),
    extreme: t("extreme"),
  } as const;
  const heatName = {
    caution: t("caution"),
    extremeCaution: t("extremeCaution"),
    danger: t("danger"),
    extremeDanger: t("extremeDanger"),
  } as const;
  // Same rule as the home page: the day's peak. Without a peak (missing data), falls back to the current value.
  const peak = c.uvPeak ? uvInfo(Math.round(c.uvPeak.uv)) : c.uv;
  return (
    <section aria-labelledby="sol" className={`${conditionCard} p-5`}>
      {peak ? (
        <>
          <h2 id="sol" className="font-display text-[22px] leading-tight font-extrabold">
            {t("title", { index: peak.index, band: bandName[peak.band] })}
          </h2>
          <p className="text-sm text-slate-500 num">
            {c.uvPeak ? t("peakAt", { time: hhmm(c.uvPeak.time) }) : null}
            {c.uvPeak && c.uv ? " · " : null}
            {c.uv ? t("now", { index: c.uv.index }) : null}
          </p>
          <UvScale uv={peak} />
          {peak.protect ? <UvAdvice avoidMidday={peak.avoidMidday} /> : null}
        </>
      ) : (
        <h2 id="sol" className={conditionHeading}>
          {t("source")}
        </h2>
      )}
      {c.heatIndexC !== null && c.heatBand !== "none" ? (
        <>
          <p className="font-semibold num">
            {t("heatTitle", { value: c.heatIndexC })} ({heatName[c.heatBand]})
          </p>
          <p className="text-sm">
            {exHeat("index")} {exHeat("sun")}
          </p>
        </>
      ) : null}
    </section>
  );
}
