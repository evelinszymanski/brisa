import { getFormatter, getTranslations } from "next-intl/server";
import type { AllPlaceData } from "@/lib/data/places-data";
import { highestUvPeak, summarizeWaterTotals, summarizeWeather } from "@/lib/domain/home";
import { uvInfo } from "@/lib/domain/sun";
import { cardColumn, sectionTitle } from "../styles";
import { UvScale } from "../UvScale";

/** "Today in Floripa": UV, water and rain/temperature cards. */
export async function TodaySummary({ data }: { data: AllPlaceData }) {
  const t = await getTranslations("Home");
  return (
    <section aria-labelledby="hoje" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="hoje" className={sectionTitle}>
          {t("summaryTitle")}
        </h2>
        {data.modelTime ? (
          <span className="text-sm text-slate-500 num">
            {t("updated", { time: data.modelTime.slice(11, 16) })}
          </span>
        ) : null}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[18px]">
        <UvCard data={data} />
        <WaterCard data={data} />
        <WeatherCard data={data} />
      </div>
    </section>
  );
}

async function UvCard({ data }: { data: AllPlaceData }) {
  const t = await getTranslations("Home");
  const sun = await getTranslations("Sun");
  const ex = await getTranslations("Explain");
  const peak = highestUvPeak(data.items);
  const uv = peak ? uvInfo(Math.round(peak.uv)) : null;
  return (
    <div className={cardColumn}>
      <h3 className="font-display text-lg font-extrabold">
        {sun("title", { index: uv?.index ?? "–", band: uv ? sun(uv.band) : "–" })}
      </h3>
      {uv && peak ? (
        <>
          <p className="text-sm text-slate-500">{t("uvSub", { time: peak.time.slice(11, 16) })}</p>
          <UvScale uv={uv} />
          <p className="text-sm text-[#3d5566]">{ex("uv.protect")}</p>
        </>
      ) : (
        <p>{t("summaryUnavailable")}</p>
      )}
    </div>
  );
}

async function WaterCard({ data }: { data: AllPlaceData }) {
  const t = await getTranslations("Home");
  const f = await getFormatter();
  const { good, poor, none, total, firstSample, lastSample } = summarizeWaterTotals(data.items);
  const shortDate = (d: string) =>
    f.dateTime(new Date(`${d}T12:00:00Z`), { day: "numeric", month: "short", timeZone: "UTC" });
  const width = (n: number) => (total ? `${(n / total) * 100}%` : "0%");
  if (!data.waterOk || total === 0) {
    return (
      <div className={cardColumn}>
        <p>{t("summaryUnavailable")}</p>
      </div>
    );
  }
  return (
    <div className={cardColumn}>
      <h3 className="font-display text-lg font-extrabold num">{t("waterHead", { good, total })}</h3>
      {firstSample && lastSample ? (
        <p className="text-sm text-slate-500">
          {t("waterSub", { from: shortDate(firstSample), to: shortDate(lastSample) })}
        </p>
      ) : null}
      <div
        role="img"
        aria-label={`${t("legendGood", { n: good })}, ${t("legendPoor", { n: poor })}, ${t("legendNone", { n: none })}`}
        className="flex h-3 overflow-hidden rounded-full bg-[#eceff1]"
      >
        <span className="bg-good-fg" style={{ width: width(good) }} />
        <span className="bg-bad-fg" style={{ width: width(poor) }} />
        <span className="bg-[#9aa7b0]" style={{ width: width(none) }} />
      </div>
      <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm num">
        <li className="text-good-fg">✓ {t("legendGood", { n: good })}</li>
        <li className="text-bad-fg">✕ {t("legendPoor", { n: poor })}</li>
        <li className="text-neutral-fg">– {t("legendNone", { n: none })}</li>
      </ul>
    </div>
  );
}

async function WeatherCard({ data }: { data: AllPlaceData }) {
  const t = await getTranslations("Home");
  const rain = await getTranslations("Rain");
  const f = await getFormatter();
  const { maxRainMmPerH, airTempC, seaTempC } = summarizeWeather(data.items);
  const degrees = (n: number) => `${f.number(n, { maximumFractionDigits: 0 })} °C`;
  return (
    <div className={cardColumn}>
      <h3 className="font-display text-lg font-extrabold">{rain("title")}</h3>
      {data.weatherOk ? (
        <>
          <p className="text-[15px] num">
            {maxRainMmPerH > 0
              ? rain("last24h", { mm: f.number(maxRainMmPerH, { maximumFractionDigits: 1 }) })
              : rain("none")}
          </p>
          {maxRainMmPerH > 0 ? <p className="text-sm text-slate-500">{t("rainSub")}</p> : null}
          <p className="mt-auto text-[15px] font-semibold num">
            {airTempC !== null ? `${degrees(airTempC)} ${t("air")}` : null}
            {airTempC !== null && seaTempC !== null ? " / " : null}
            {seaTempC !== null ? `${degrees(seaTempC)} ${t("sea")}` : null}
          </p>
        </>
      ) : (
        <p>{t("summaryUnavailable")}</p>
      )}
    </div>
  );
}
