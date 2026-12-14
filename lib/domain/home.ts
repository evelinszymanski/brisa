import type { Place } from "@/lib/places";
import { REGIONS } from "@/lib/places";
import type { Conditions } from "./conditions";
import type { WaterLevel, WaterSummary } from "./water";

/** What the home page summaries need from each place. */
export type HomeItem = {
  place: Pick<Place, "kind" | "region">;
  water: WaterSummary | null;
  conditions: Pick<Conditions, "uvPeak" | "rain" | "airTempC" | "sea"> | null;
};

const average = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export type WaterTotals = {
  good: number;
  poor: number;
  total: number;
  /** Points that are neither suitable nor unsuitable (suspended or undetermined). */
  none: number;
  /** Oldest and newest sample date (YYYY-MM-DD) across all points, or null. */
  firstSample: string | null;
  lastSample: string | null;
};

/** Water: sum of the points of all places. */
export function summarizeWaterTotals(items: readonly HomeItem[]): WaterTotals {
  const sum = (k: "good" | "poor" | "total") => items.reduce((n, i) => n + (i.water?.[k] ?? 0), 0);
  const good = sum("good");
  const poor = sum("poor");
  const total = sum("total");
  const dates = items.flatMap((i) => (i.water?.lastSample ? [i.water.lastSample] : [])).sort();
  return {
    good,
    poor,
    total,
    none: Math.max(0, total - good - poor),
    firstSample: dates[0] ?? null,
    lastSample: dates.at(-1) ?? null,
  };
}

/** UV: the highest peak of the day across places. */
export function highestUvPeak(items: readonly HomeItem[]): { time: string; uv: number } | null {
  return items.reduce<{ time: string; uv: number } | null>((best, i) => {
    const peak = i.conditions?.uvPeak;
    return peak && (!best || peak.uv > best.uv) ? peak : best;
  }, null);
}

/** Rain and temperatures: the worst hourly rain, and the mean air and sea temperature across places. */
export function summarizeWeather(items: readonly HomeItem[]) {
  const present = (xs: (number | null | undefined)[]) => xs.filter((x): x is number => x != null);
  return {
    maxRainMmPerH: items.reduce((m, i) => Math.max(m, i.conditions?.rain?.maxMmPerH ?? 0), 0),
    airTempC: average(present(items.map((i) => i.conditions?.airTempC))),
    seaTempC: average(present(items.map((i) => i.conditions?.sea?.waterTempC))),
  };
}

export type RegionSummary = {
  region: (typeof REGIONS)[number];
  count: number;
  good: number;
  poor: number;
  none: number;
};

/** Beaches grouped by region of the island, skipping regions without beaches. */
export function summarizeRegions(items: readonly HomeItem[]): RegionSummary[] {
  return REGIONS.filter((region) => region !== "lagoa")
    .map((region) => {
      const inRegion = items.filter((i) => i.place.kind === "beach" && i.place.region === region);
      const count = (level: WaterLevel) => inRegion.filter((i) => i.water?.level === level).length;
      const good = count("good");
      const poor = count("poor");
      return { region, count: inRegion.length, good, poor, none: inRegion.length - good - poor };
    })
    .filter((r) => r.count > 0);
}

/** One status for a whole region: all suitable, some suitable, none suitable but some unsuitable, or no data. */
export function regionLevel({
  good,
  poor,
  count,
}: Pick<RegionSummary, "good" | "poor" | "count">): WaterLevel {
  if (good === count) return "good";
  if (good > 0) return "partial";
  return poor > 0 ? "poor" : "none";
}
