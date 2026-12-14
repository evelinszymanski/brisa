import { getFormatter, getTranslations } from "next-intl/server";
import type { Conditions } from "@/lib/domain/conditions";
import { uvInfo } from "@/lib/domain/sun";
import { UV_COLOR } from "./shared";

/** Hour by hour (model): UV in a colored circle and, on beaches, the wave height. */
export async function HoursStrip({ c, kind }: { c: Conditions; kind: "beach" | "lagoon" }) {
  const t = await getTranslations("Place");
  const sun = await getTranslations("Sun");
  const sea = await getTranslations("Sea");
  const f = await getFormatter();
  const withUv = c.hours.filter((h) => h.uv !== null);
  if (withUv.length === 0) return null;
  const bandName = {
    low: sun("low"),
    moderate: sun("moderate"),
    high: sun("high"),
    veryHigh: sun("veryHigh"),
    extreme: sun("extreme"),
  } as const;
  const nowHour = c.time.slice(0, 13);
  // The title is "Through the afternoon"; in the morning or at night the list starts earlier, so the title becomes "of the day".
  const afternoon = Number(c.hours[0]?.time.slice(11, 13)) >= 12;
  return (
    <section aria-labelledby="horas" className="flex flex-col gap-2.5">
      <h2 id="horas" className="font-display text-[22px] font-extrabold">
        {afternoon ? t("hoursTitleAfternoon") : t("hoursTitle")}
      </h2>
      <ul
        tabIndex={0}
        aria-labelledby="horas"
        className="brisa-scroll m-0 flex list-none gap-2 overflow-x-auto p-0 pb-2 num focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ocean-900"
      >
        {c.hours.map((h) => {
          const uv = h.uv === null ? null : uvInfo(Math.round(h.uv));
          const time = `${h.time.slice(11, 13)}h`;
          const isNow = h.time.slice(0, 13) === nowHour;
          return (
            <li
              key={h.time}
              className="flex w-[84px] flex-none flex-col items-center gap-1.5 rounded-2xl border border-sand-200 bg-white px-2 py-3 text-[13px]"
            >
              <span className="text-[15px] font-bold">{isNow ? t("hourNow") : time}</span>
              {uv ? (
                <>
                  <span
                    role="img"
                    aria-label={t("hourUv", { time, uv: uv.index })}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-bold ${UV_COLOR[uv.band]}`}
                  >
                    {uv.index}
                  </span>
                  <span className="flex min-h-[2.5em] items-center text-center leading-tight">
                    {bandName[uv.band]}
                  </span>
                </>
              ) : null}
              {kind === "beach" && h.waveM !== null ? (
                <span className="flex items-center gap-1.5 text-[#3d5566]">
                  <svg
                    width="18"
                    height="12"
                    viewBox="0 0 22 14"
                    role="img"
                    aria-label={sea("label")}
                    className="flex-none"
                  >
                    <path
                      d="M1 10q2.5-3 5 0t5 0 5 0 5 0"
                      fill="none"
                      stroke="#0E6A9E"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M1 4q2.5-3 5 0t5 0 5 0 5 0"
                      fill="none"
                      stroke="#0E6A9E"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  {f.number(h.waveM, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="text-[13px] text-slate-500">{kind === "beach" ? t("hoursNote") : t("hoursNoteLagoon")}</p>
    </section>
  );
}
