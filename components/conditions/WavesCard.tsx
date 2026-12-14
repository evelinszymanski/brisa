import { getFormatter, getTranslations } from "next-intl/server";
import type { Conditions } from "@/lib/domain/conditions";
import { compass8 } from "@/lib/domain/wind";
import { conditionCard, conditionHeading } from "./shared";

/** Wave height, period, direction and exposure (beaches only). */
export async function WavesCard({ c }: { c: Conditions }) {
  const t = await getTranslations("Sea");
  const w = await getTranslations("Wind");
  const f = await getFormatter();
  const exposure = {
    "head-on": t("exposureHeadOn"),
    oblique: t("exposureOblique"),
    behind: t("exposureBehind"),
  } as const;
  return (
    <section aria-labelledby="mar" className={conditionCard}>
      <svg width="56" height="34" viewBox="0 0 56 34" aria-hidden="true">
        <path
          d="M2 26q6.5-7 13 0t13 0 13 0 13 0"
          fill="none"
          stroke="#0E6A9E"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M2 16q6.5-7 13 0t13 0 13 0 13 0"
          fill="none"
          stroke="#0E6A9E"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      {c.sea ? (
        <>
          <h2 id="mar" className={conditionHeading}>
            {t("title", { m: f.number(c.sea.waveM, { maximumFractionDigits: 1 }) })}
          </h2>
          <p className="text-sm text-[#3d5566] num">
            {c.sea.periodS !== null ? t("period", { s: c.sea.periodS }) : null}
            {c.sea.waveFromDeg !== null
              ? `${c.sea.periodS !== null ? " · " : ""}${t("from", { dir: w(compass8(c.sea.waveFromDeg)) })}`
              : null}
          </p>
          {c.sea.exposure ? <p className="text-sm text-[#3d5566]">{exposure[c.sea.exposure]}</p> : null}
        </>
      ) : (
        <>
          <h2 id="mar" className={conditionHeading}>
            {t("title", { m: "—" })}
          </h2>
          <p className="text-sm">{t("unavailable")}</p>
        </>
      )}
    </section>
  );
}
