import { RAIN_HEAVY_MM_PER_H, RAIN_THRESHOLD_VERIFIED, RAIN_WINDOW_HOURS } from "./thresholds";

export type RecentRain = {
  /** Highest hourly precipitation in the window (mm/h). */
  maxMmPerH: number;
  /** Window total (mm). */
  totalMm: number;
  hours: number;
  /** Passed the limit. While `thresholdVerified` is false, the UI only shows the value in mm and does not call the rain "heavy". */
  aboveThreshold: boolean;
  thresholdVerified: boolean;
};

const asMs = (local: string) => Date.parse(`${local.slice(0, 16)}:00Z`); // local times handled uniformly

/**
 * Rain in the last 24 h up to `now` (local time "YYYY-MM-DDTHH:mm", same as Open-Meteo's).
 * Picks hours by time, never by position (with past_days=1 index 0 is yesterday).
 * Model data (Open-Meteo), not a measurement.
 */
export function rainLast24h(
  times: readonly string[],
  precip: readonly (number | null)[],
  now: string,
): RecentRain | null {
  const end = asMs(now);
  const start = end - RAIN_WINDOW_HOURS * 3_600_000;
  const values: number[] = [];
  times.forEach((t, i) => {
    const ms = asMs(t);
    const v = precip[i];
    if (ms > start && ms <= end && v !== null && v !== undefined) values.push(v);
  });
  if (values.length === 0) return null;
  const maxMmPerH = Math.max(...values);
  return {
    maxMmPerH,
    totalMm: Math.round(values.reduce((s, v) => s + v, 0) * 10) / 10,
    hours: values.length,
    aboveThreshold: maxMmPerH >= RAIN_HEAVY_MM_PER_H,
    thresholdVerified: RAIN_THRESHOLD_VERIFIED,
  };
}
