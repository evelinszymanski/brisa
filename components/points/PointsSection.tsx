import { getPointAnalyses } from "@/lib/data/sources";
import type { PlaceData } from "@/lib/data/places-data";
import { shortPointName } from "@/lib/point-names";
import { isStale } from "@/lib/domain/water";
import type { Analysis } from "@/lib/sources/ima";
import { PointsExplorer, type PointView } from "./PointsExplorer";

async function analysesFor(code: string): Promise<Analysis[] | null> {
  try {
    return await getPointAnalyses(code);
  } catch {
    return null;
  }
}

/** Fetches the analyses of each of the place's points and hands them to the explorer (client). */
export async function PointsSection({
  data,
  today,
  rainText,
}: {
  data: PlaceData;
  today: string;
  rainText: string | null;
}) {
  const analyses = await Promise.all(data.points.map((p) => analysesFor(p.code)));
  const points: PointView[] = data.points.map((p, i) => ({
    code: p.code,
    name: p.name,
    short: shortPointName(p.name),
    status: p.status,
    lastSample: p.lastSample,
    stale: isStale(p.lastSample, today),
    locationText: p.locationText,
    lat: p.lat,
    lon: p.lon,
    analyses: analyses[i] ?? null,
  }));
  return (
    <PointsExplorer
      points={points}
      water={data.water}
      outlineName={data.place.kind === "lagoon" ? data.place.name : null}
      rainText={rainText}
    />
  );
}
