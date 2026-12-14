/**
 * Checks the real sources: does the format still match the schemas and are the curated places still linked to IMA points?
 * Exits with code 1 if something changed (the daily GitHub Action opens an issue). Usage: pnpm check-sources
 */
import { readFile } from "node:fs/promises";
import { fetchImaAnalyses, fetchImaPoints, FLORIANOPOLIS_IBGE } from "../lib/sources/ima";
import { fetchForecast, fetchMarine } from "../lib/sources/meteo";
import { parsePlaces, validatePlaces } from "../lib/places";

const problems: string[] = [];
const check = async (name: string, fn: () => Promise<string>) => {
  try {
    console.log(`ok   ${name}: ${await fn()}`);
  } catch (e) {
    problems.push(`${name}: ${(e as Error).message}`);
    console.error(`FAIL ${name}: ${(e as Error).message}`);
  }
};

async function main() {
  await check("IMA pontos", async () => {
    const pts = (await fetchImaPoints()).filter((p) => p.municipalityIbge === FLORIANOPOLIS_IBGE);
    if (pts.length < 50) throw new Error(`só ${pts.length} pontos em Florianópolis`);
    const places = parsePlaces(JSON.parse(await readFile("data/places.json", "utf8")));
    const errs = validatePlaces(
      places,
      pts.map((p) => p.code),
    );
    if (errs.length) throw new Error(`lugares x IMA: ${errs.slice(0, 5).join("; ")}`);
    const a = await fetchImaAnalyses(pts[0]!.code);
    return `${pts.length} pontos, ${a.length} análises no primeiro`;
  });
  await check(
    "Open-Meteo forecast",
    async () => `${(await fetchForecast([{ lat: -27.6286, lon: -48.4483 }])).length} local`,
  );
  await check(
    "Open-Meteo marine",
    async () => `${(await fetchMarine([{ lat: -27.6286, lon: -48.4483 }])).length} local`,
  );

  if (problems.length) {
    console.error(`\n${problems.length} problema(s)`);
    process.exit(1);
  }
}

main();
