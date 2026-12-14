import type { Place } from "@/lib/places";
import type { WaterSummary } from "./water";

/** Everything the list needs to know about a place at that moment. null = no data. */
export type PlaceSnapshot = {
  place: Place;
  water: WaterSummary;
  /** Rain in the last 24 h passed the limit. */
  rainAlert: boolean;
  waveM: number | null;
  windKmh: number | null;
  waterTempC: number | null;
};

/** "Swimming": has at least one suitable point and there is no rain alert. */
export const canSwim = (s: PlaceSnapshot) => s.water.good > 0 && !s.rainAlert;

export type SortKey = "name" | "water" | "wave" | "wind" | "waterTemp";

const WATER_RANK = { good: 0, partial: 1, poor: 2, none: 3 } as const;

/** null always goes last ("no data last" order). */
function byNullable(a: number | null, b: number | null, dir: 1 | -1): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return (a - b) * dir;
}

export function sortPlaces(list: readonly PlaceSnapshot[], key: SortKey): PlaceSnapshot[] {
  const byName = (a: PlaceSnapshot, b: PlaceSnapshot) => a.place.name.localeCompare(b.place.name, "pt");
  const cmp: Record<SortKey, (a: PlaceSnapshot, b: PlaceSnapshot) => number> = {
    name: byName,
    water: (a, b) => WATER_RANK[a.water.level] - WATER_RANK[b.water.level] || b.water.good - a.water.good,
    wave: (a, b) => byNullable(a.waveM, b.waveM, 1),
    wind: (a, b) => byNullable(a.windKmh, b.windKmh, 1),
    waterTemp: (a, b) => byNullable(a.waterTempC, b.waterTempC, -1),
  };
  return [...list].sort((a, b) => cmp[key](a, b) || byName(a, b));
}
