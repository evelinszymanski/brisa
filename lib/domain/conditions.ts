import type { ForecastLocation, MarineLocation } from "@/lib/sources/meteo";
import type { Place } from "@/lib/places";
import { heatBand, heatIndexC, uvInfo, uvPeak, type HeatBand, type UvInfo } from "./sun";
import { rainLast24h, type RecentRain } from "./rain";
import { beaufort, windRelation, type WindRelation } from "./wind";
import { seaStateCode, waveExposure, type WaveExposure } from "./sea";

/** One hour of the day: UV (model) and wave height (marine model, beaches only). */
export type HourPoint = { time: string; uv: number | null; waveM: number | null };

const hourOf = (local: string) => Number(local.slice(11, 13));

/**
 * Daylight hours of day `date` (sunrise to sunset), starting from the current hour if it is within the day.
 * After sunset, shows the whole day. Pure: takes series with local times "YYYY-MM-DDTHH:mm".
 */
export function dayHours(args: {
  date: string;
  now: string;
  sunrise: string | null;
  sunset: string | null;
  times: readonly string[];
  uv: readonly (number | null)[];
  waveTimes?: readonly string[];
  wave?: readonly (number | null)[];
}): HourPoint[] {
  const { date, now, sunrise, sunset, times, uv, waveTimes = [], wave = [] } = args;
  if (!sunrise || !sunset) return [];
  const first = Math.ceil(hourOf(sunrise) + Number(sunrise.slice(14, 16)) / 60);
  const last = Math.floor(hourOf(sunset) + Number(sunset.slice(14, 16)) / 60);
  const nowH = hourOf(now);
  const from = nowH >= first && nowH <= last ? nowH : first;
  const waveAt = new Map(waveTimes.map((t, i) => [t, wave[i] ?? null]));
  const out: HourPoint[] = [];
  times.forEach((t, i) => {
    const h = hourOf(t);
    if (!t.startsWith(date) || h < from || h > last) return;
    const w = waveAt.get(t) ?? null;
    out.push({ time: t, uv: uv[i] ?? null, waveM: w === null ? null : Math.round(w * 10) / 10 });
  });
  return out;
}

export type Conditions = {
  /** Local time of the data ("YYYY-MM-DDTHH:mm", São Paulo time zone). Source: Open-Meteo model. */
  time: string;
  date: string;
  airTempC: number | null;
  humidityPct: number | null;
  heatIndexC: number | null;
  heatBand: HeatBand;
  windKmh: number | null;
  gustKmh: number | null;
  windFromDeg: number | null;
  beaufort: number | null;
  /** Beaches only; lagoons get no offshore/onshore label. */
  windRelation: WindRelation | null;
  uv: UvInfo | null;
  uvPeak: { time: string; uv: number } | null;
  sunrise: string | null;
  sunset: string | null;
  rain: RecentRain | null;
  /** Hour by hour (UV and waves) of the day, in daylight hours. */
  hours: HourPoint[];
  /** Beaches only: open-sea model, does not measure the surf. */
  sea: {
    waveM: number;
    waveFromDeg: number | null;
    periodS: number | null;
    stateCode: number;
    exposure: WaveExposure | null;
    waterTempC: number | null;
  } | null;
};

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Combines the forecast (and sea, for a beach) of a place. The day is found by date, never by index. */
export function buildConditions(
  place: Place,
  forecast: ForecastLocation,
  marine?: MarineLocation,
): Conditions {
  const c = forecast.current;
  const time = c.time;
  const date = time.slice(0, 10);
  const dayIdx = forecast.daily.time.indexOf(date);
  const hi =
    c.temperature_2m !== null && c.relative_humidity_2m !== null
      ? heatIndexC(c.temperature_2m, c.relative_humidity_2m)
      : null;
  const isBeach = place.kind === "beach";

  let sea: Conditions["sea"] = null;
  if (isBeach && marine && marine.current.wave_height !== null) {
    const wave = marine.current.wave_height;
    const from = marine.current.wave_direction;
    sea = {
      waveM: round1(wave),
      waveFromDeg: from,
      periodS: marine.current.wave_period === null ? null : Math.round(marine.current.wave_period),
      stateCode: seaStateCode(wave),
      exposure: from !== null && place.facingDeg !== undefined ? waveExposure(from, place.facingDeg) : null,
      waterTempC:
        marine.current.sea_surface_temperature === null
          ? null
          : Math.round(marine.current.sea_surface_temperature),
    };
  }

  return {
    time,
    date,
    airTempC: c.temperature_2m === null ? null : Math.round(c.temperature_2m),
    humidityPct: c.relative_humidity_2m,
    heatIndexC: hi === null ? null : Math.round(hi),
    heatBand: hi === null ? "none" : heatBand(hi),
    windKmh: c.wind_speed_10m === null ? null : Math.round(c.wind_speed_10m),
    gustKmh: c.wind_gusts_10m === null ? null : Math.round(c.wind_gusts_10m),
    windFromDeg: c.wind_direction_10m,
    beaufort: c.wind_speed_10m === null ? null : beaufort(c.wind_speed_10m),
    windRelation:
      isBeach && c.wind_speed_10m !== null && c.wind_direction_10m !== null && place.facingDeg !== undefined
        ? windRelation(c.wind_direction_10m, place.facingDeg, c.wind_speed_10m)
        : null,
    uv: c.uv_index === null ? null : uvInfo(c.uv_index),
    uvPeak: uvPeak(forecast.hourly.time, forecast.hourly.uv_index, date),
    sunrise: dayIdx >= 0 ? (forecast.daily.sunrise[dayIdx] ?? null) : null,
    sunset: dayIdx >= 0 ? (forecast.daily.sunset[dayIdx] ?? null) : null,
    rain: rainLast24h(forecast.hourly.time, forecast.hourly.precipitation, time),
    hours: dayHours({
      date,
      now: time,
      sunrise: dayIdx >= 0 ? (forecast.daily.sunrise[dayIdx] ?? null) : null,
      sunset: dayIdx >= 0 ? (forecast.daily.sunset[dayIdx] ?? null) : null,
      times: forecast.hourly.time,
      uv: forecast.hourly.uv_index,
      waveTimes: isBeach ? marine?.hourly.time : undefined,
      wave: isBeach ? marine?.hourly.wave_height : undefined,
    }),
    sea,
  };
}
