import { cacheLife, cacheTag } from "next/cache";
import { fetchImaAnalyses, fetchImaPoints, FLORIANOPOLIS_IBGE } from "@/lib/sources/ima";
import { fetchForecast, fetchMarine, type Coord } from "@/lib/sources/meteo";

/**
 * Source cache layer for Server Components (profiles in next.config.ts).
 * If a revalidation fails, Next keeps the last good version in the cache.
 */

export async function getFloripaPoints() {
  "use cache";
  cacheLife("ima");
  cacheTag("ima");
  const all = await fetchImaPoints();
  return all.filter((p) => p.municipalityIbge === FLORIANOPOLIS_IBGE);
}

export async function getPointAnalyses(code: string) {
  "use cache";
  cacheLife("ima");
  cacheTag("ima", `ima:${code}`);
  return fetchImaAnalyses(code);
}

export async function getForecast(coords: Coord[]) {
  "use cache";
  cacheLife("meteo");
  cacheTag("meteo");
  return fetchForecast(coords);
}

export async function getMarine(coords: Coord[]) {
  "use cache";
  cacheLife("meteo");
  cacheTag("meteo");
  return fetchMarine(coords);
}
