/**
 * Real-source check: prints the IMA points in Florianópolis and the forecast for 3 beaches.
 * Usage: pnpm sources
 */
import { fetchImaAnalyses, fetchImaPoints, FLORIANOPOLIS_IBGE } from "../lib/sources/ima";
import { fetchForecast, fetchMarine } from "../lib/sources/meteo";

const SAMPLE = [
  { name: "Joaquina", lat: -27.6286, lon: -48.4483 },
  { name: "Mole", lat: -27.6025, lon: -48.4329 },
  { name: "Ingleses", lat: -27.4389, lon: -48.3946 },
];

async function main() {
  const points = (await fetchImaPoints()).filter((p) => p.municipalityIbge === FLORIANOPOLIS_IBGE);
  const byStatus = Object.groupBy(points, (p) => p.status);
  console.log(`IMA · ${points.length} pontos em Florianópolis`);
  for (const [status, list] of Object.entries(byStatus)) console.log(`  ${status}: ${list?.length}`);

  const joaquina = points.find((p) => p.name === "Ponto 33" && /joaquina/i.test(p.beachName));
  if (joaquina) {
    const analyses = await fetchImaAnalyses(joaquina.code);
    console.log(
      `\n${joaquina.beachName} · ${joaquina.name} · ${joaquina.status} (coleta ${joaquina.lastSample})`,
    );
    console.table(
      analyses.map((a) => ({
        data: a.date,
        situacao: a.status,
        ecoli: a.ecoli
          ? `${a.ecoli.qualifier === "lt" ? "<" : a.ecoli.qualifier === "gt" ? ">" : ""}${a.ecoli.value}`
          : "—",
        chuva: a.rain,
        agua: a.waterTempC,
      })),
    );
  }

  const [forecast, marine] = await Promise.all([fetchForecast(SAMPLE), fetchMarine(SAMPLE)]);
  console.log("\nOpen-Meteo (agora)");
  console.table(
    SAMPLE.map((s, i) => ({
      praia: s.name,
      ar: forecast[i]?.current.temperature_2m,
      uv: forecast[i]?.current.uv_index,
      uvMaxHoje: forecast[i]?.daily.uv_index_max[1],
      ventoKmh: forecast[i]?.current.wind_speed_10m,
      ventoDe: forecast[i]?.current.wind_direction_10m,
      ondasM: marine[i]?.current.wave_height,
      mar: marine[i]?.current.sea_surface_temperature,
    })),
  );
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
