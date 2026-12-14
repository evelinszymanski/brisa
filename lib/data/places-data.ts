import { cacheLife, cacheTag } from "next/cache";
import { buildConditions, type Conditions } from "@/lib/domain/conditions";
import { summarizeWater, type WaterSummary } from "@/lib/domain/water";
import { places, type Place } from "@/lib/places";
import type { SamplingPoint } from "@/lib/sources/ima";
import { getFloripaPoints, getForecast, getMarine } from "./sources";

/** Data for one place: each block is null if the source is down (the UI shows "unavailable"). */
export type PlaceData = {
  place: Place;
  points: SamplingPoint[];
  water: WaterSummary | null;
  conditions: Conditions | null;
};

export type AllPlaceData = {
  items: PlaceData[];
  /** Today's date (YYYY-MM-DD, São Paulo). */
  today: string;
  /** Local time of the model data, or null. */
  modelTime: string | null;
  waterOk: boolean;
  weatherOk: boolean;
};

/** Today in the São Paulo time zone, regardless of the server's time zone. */
function todayInSaoPaulo(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

async function safe<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch {
    return null;
  }
}

type Sources = {
  points: SamplingPoint[] | null;
  forecast: Awaited<ReturnType<typeof getForecast>> | null;
  marine: Awaited<ReturnType<typeof getMarine>> | null;
};

const BEACHES = places.filter((p) => p.kind === "beach");

/** Fetches the three sources; any failure propagates the error (so it is never stored in the cache). */
async function fetchAll(): Promise<Sources> {
  const [points, forecast, marine] = await Promise.all([
    getFloripaPoints(),
    getForecast(places.map((p) => ({ lat: p.center[0], lon: p.center[1] }))),
    getMarine(BEACHES.map((p) => ({ lat: p.center[0], lon: p.center[1] }))),
  ]);
  return { points, forecast, marine };
}

function assemble({ points, forecast, marine }: Sources): AllPlaceData {
  const byCode = new Map((points ?? []).map((p) => [p.code, p]));
  const today = forecast?.[0]?.current.time.slice(0, 10) ?? todayInSaoPaulo();

  const items = places.map((place, i): PlaceData => {
    const pts = place.imaPoints.flatMap((c) => {
      const p = byCode.get(c);
      return p ? [p] : [];
    });
    const f = forecast?.[i];
    const m = marine?.[BEACHES.indexOf(place)];
    return {
      place,
      points: pts,
      water: points ? summarizeWater(pts, today) : null,
      conditions: f ? buildConditions(place, f, m) : null,
    };
  });

  return {
    items,
    today,
    modelTime: forecast?.[0]?.current.time ?? null,
    waterOk: points !== null,
    weatherOk: forecast !== null,
  };
}

/** Only caches when all three sources answered: a passing failure must not stay on screen for 30 min. */
async function loadAllCached(): Promise<AllPlaceData> {
  "use cache";
  cacheLife("meteo");
  cacheTag("ima", "meteo");
  return assemble(await fetchAll());
}

/**
 * Everything the pages need, in one pass: IMA + Open-Meteo (one forecast call
 * and one marine call for all places). If a source fails, shows whatever is available
 * without caching the incomplete result.
 */
export async function getAllPlaceData(): Promise<AllPlaceData> {
  try {
    return await loadAllCached();
  } catch {
    const [points, forecast, marine] = await Promise.all([
      safe(() => getFloripaPoints()),
      safe(() => getForecast(places.map((p) => ({ lat: p.center[0], lon: p.center[1] })))),
      safe(() => getMarine(BEACHES.map((p) => ({ lat: p.center[0], lon: p.center[1] })))),
    ]);
    return assemble({ points, forecast, marine });
  }
}
