/**
 * Validates data/places.json: schema and coverage of the IMA points.
 * Usage: pnpm validate-data           (against the data/ima-points.json snapshot)
 *      pnpm validate-data --live    (against the live IMA API: warns about new points)
 */
import { readFile } from "node:fs/promises";
import { fetchImaPoints, FLORIANOPOLIS_IBGE, type SamplingPoint } from "../lib/sources/ima";
import { parsePlaces, validatePlaces } from "../lib/places";

async function main() {
  const places = parsePlaces(JSON.parse(await readFile("data/places.json", "utf8")));
  const source: SamplingPoint[] = process.argv.includes("--live")
    ? (await fetchImaPoints()).filter((p) => p.municipalityIbge === FLORIANOPOLIS_IBGE)
    : (JSON.parse(await readFile("data/ima-points.json", "utf8")) as SamplingPoint[]);

  const errors = validatePlaces(
    places,
    source.map((p) => p.code),
  );
  const missingFacing = places
    .filter((p) => p.kind === "beach" && p.facingDeg === undefined)
    .map((p) => p.slug);
  if (missingFacing.length) console.warn(`Aviso: praias sem orientação: ${missingFacing.join(", ")}`);

  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  console.log(
    `OK: ${places.length} lugares, ${source.length} pontos do IMA, todos ligados a exatamente um lugar.`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
