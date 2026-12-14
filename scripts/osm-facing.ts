/**
 * Computes each beach's `facingDeg` from the OpenStreetMap coastline (Overpass).
 * Runs only during curation (never in production). Data © OpenStreetMap contributors (ODbL).
 *
 * Usage: pnpm osm-facing [slug ...]   (no arguments: all beaches)
 * Output: updates data/places.json and writes data/facing-report.json (diagnostics and segments used).
 */
import { readFile, writeFile } from "node:fs/promises";
import { facingFromCoast, type LatLon } from "../lib/geo";
import { fetchJson } from "../lib/sources/http";
import type { SamplingPoint } from "../lib/sources/ima";
import { z } from "zod";

const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const RADIUS_M = 400;
const PAUSE_MS = 4000;

const Response = z.object({
  elements: z.array(
    z.object({
      type: z.literal("way"),
      id: z.number(),
      // with out geom(bbox), nodes outside the box come as null
      geometry: z.array(z.object({ lat: z.number(), lon: z.number() }).nullable()).optional(),
    }),
  ),
});

type PlaceRow = { slug: string; kind: string; imaPoints: string[]; facingDeg?: number } & Record<
  string,
  unknown
>;

async function coastWays(anchors: LatLon[]): Promise<LatLon[][]> {
  // One query per beach: coast within RADIUS_M of each point, with the geometry clipped to a box
  // (the island's coast is one huge line; without clipping the response gets heavy and the server fails).
  const pad = 0.007;
  const lats = anchors.map((p) => p[0]);
  const lons = anchors.map((p) => p[1]);
  const bbox = [
    Math.min(...lats) - pad,
    Math.min(...lons) - pad,
    Math.max(...lats) + pad,
    Math.max(...lons) + pad,
  ]
    .map((n) => n.toFixed(5))
    .join(",");
  const parts = anchors
    .map((p) => `way[natural=coastline](around:${RADIUS_M + 100},${p[0]},${p[1]});`)
    .join("");
  const query = `[out:json][timeout:25];(${parts});out geom(${bbox});`;
  const init = {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ data: query }),
  };
  let json: unknown;
  let lastError: unknown;
  for (let attempt = 0; attempt < 5 * ENDPOINTS.length && json === undefined; attempt++) {
    try {
      json = await fetchJson(ENDPOINTS[attempt % ENDPOINTS.length] as string, init, fetch, 25_000);
    } catch (e) {
      lastError = e;
      await sleep(Math.min(5000 * (attempt + 1), 45_000)); // growing wait: the public server is overloaded
    }
  }
  if (json === undefined) throw lastError;
  if (typeof json !== "object" || json === null) throw new Error("resposta inesperada");
  // splits each path at the null nodes, so no segments are created between leaving and re-entering the box
  return Response.parse(json).elements.flatMap((e) => {
    const runs: LatLon[][] = [[]];
    for (const g of e.geometry ?? []) {
      if (g === null) runs.push([]);
      else runs[runs.length - 1]!.push([g.lat, g.lon]);
    }
    return runs.filter((r) => r.length >= 2);
  });
}

async function main() {
  const force = process.argv.includes("--force");
  const only = new Set(process.argv.slice(2).filter((a) => !a.startsWith("--")));
  const places = JSON.parse(await readFile("data/places.json", "utf8")) as PlaceRow[];
  const points = JSON.parse(await readFile("data/ima-points.json", "utf8")) as SamplingPoint[];
  const byCode = new Map(points.map((p) => [p.code, p]));
  let report: Record<string, unknown> = {};
  try {
    report = JSON.parse(await readFile("data/facing-report.json", "utf8"));
  } catch {
    /* first run */
  }

  for (const place of places) {
    if (place.kind !== "beach" || (only.size && !only.has(place.slug))) continue;
    if (!force && place.facingDeg !== undefined && report[place.slug]) continue; // already computed
    const anchors = place.imaPoints.flatMap((c) => {
      const p = byCode.get(c);
      return p ? [[p.lat, p.lon] as LatLon] : [];
    });
    try {
      const ways = await coastWays(anchors);
      const facing = facingFromCoast(ways, anchors, RADIUS_M);
      if (!facing) {
        console.log(`${place.slug.padEnd(26)} sem linha de costa em ${RADIUS_M} m`);
        report[place.slug] = { error: "sem costa" };
      } else {
        place.facingDeg = facing.deg;
        report[place.slug] = {
          ...facing,
          ways: ways.map((w) => w.map(([a, b]) => [Math.round(a * 1e5) / 1e5, Math.round(b * 1e5) / 1e5])),
        };
        console.log(
          `${place.slug.padEnd(26)} ${String(facing.deg).padStart(3)}°  concentração ${facing.concentration}  (${facing.segments} segmentos)`,
        );
      }
    } catch (e) {
      console.log(`${place.slug.padEnd(26)} ERRO ${(e as Error).message}`);
    }
    // saves after each beach: if Overpass goes down midway, nothing is lost
    await writeFile("data/places.json", JSON.stringify(places, null, 2) + "\n");
    await writeFile("data/facing-report.json", JSON.stringify(report) + "\n");
    await sleep(PAUSE_MS);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
