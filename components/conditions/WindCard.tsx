import { getTranslations } from "next-intl/server";
import type { Conditions } from "@/lib/domain/conditions";
import { CALM_WIND_KMH } from "@/lib/domain/thresholds";
import { compass8 } from "@/lib/domain/wind";
import { conditionCard, conditionHeading } from "./shared";

/** Wind speed, direction, gusts and, on beaches, whether it blows offshore, onshore or along the coast. */
export async function WindCard({ c }: { c: Conditions }) {
  const w = await getTranslations("Wind");
  const exWind = await getTranslations("Explain.wind");
  const relation = {
    offshore: exWind("offshore"),
    onshore: exWind("onshore"),
    sideshore: exWind("sideshore"),
  } as const;
  const calm = c.windRelation === "calm" || (c.windKmh !== null && c.windKmh <= CALM_WIND_KMH);
  return (
    <section aria-labelledby="vento" className={conditionCard}>
      {c.windKmh !== null ? (
        <>
          <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
            <circle cx="17" cy="17" r="15" fill="#F4F1EA" />
            {c.windFromDeg !== null && !calm ? (
              <g transform={`rotate(${c.windFromDeg} 17 17)`}>
                <path
                  d="M17 6v18M11 18l6 6 6-6"
                  fill="none"
                  stroke="#0B2A3C"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ) : (
              <path d="M9 17h16" stroke="#0B2A3C" strokeWidth="2.6" strokeLinecap="round" />
            )}
          </svg>
          <h2 id="vento" className={conditionHeading}>
            {calm ? w("calm") : w("title", { kmh: c.windKmh })}
          </h2>
          <p className="text-sm text-[#3d5566] num">
            {c.windFromDeg !== null && !calm ? w("from", { dir: w(compass8(c.windFromDeg)) }) : null}
            {c.gustKmh !== null && !calm ? `, ${w("gust", { kmh: c.gustKmh })}` : null}
          </p>
          {c.windRelation && c.windRelation !== "calm" ? (
            <p className="text-sm text-[#3d5566]">{relation[c.windRelation]}</p>
          ) : null}
        </>
      ) : (
        <h2 id="vento" className={conditionHeading}>
          {w("title", { kmh: "—" })}
        </h2>
      )}
    </section>
  );
}
