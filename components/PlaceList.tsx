import type { ReactNode } from "react";
import { getAllPlaceData } from "@/lib/data/places-data";
import type { PlaceSnapshot } from "@/lib/domain/list";
import { PlaceExplorer } from "./PlaceExplorer";

const NO_WATER = {
  total: 0,
  good: 0,
  poor: 0,
  suspended: 0,
  undetermined: 0,
  level: "none" as const,
  lastSample: null,
  stale: true,
};

/** Builds each place's data and hands it to the interactive list. */
export async function PlaceList({ kind, heading }: { kind: "beach" | "lagoon"; heading?: ReactNode }) {
  const { items } = await getAllPlaceData();
  const snapshots: PlaceSnapshot[] = items
    .filter((d) => d.place.kind === kind)
    .map((d) => ({
      place: d.place,
      water: d.water ?? NO_WATER,
      // The rain limit is still provisional (docs/FONTES.md): it only counts as a filter once verified.
      rainAlert: !!d.conditions?.rain?.aboveThreshold && d.conditions.rain.thresholdVerified,
      waveM: d.conditions?.sea?.waveM ?? null,
      windKmh: d.conditions?.windKmh ?? null,
      waterTempC: d.conditions?.sea?.waterTempC ?? null,
    }));
  return <PlaceExplorer items={snapshots} heading={heading} />;
}
