/**
 * Inventory of the IMA points in Florianópolis, grouped by beach.
 * Usage: pnpm inventory  → writes data/ima-points.json (snapshot, for curation only)
 */
import { writeFile } from "node:fs/promises";
import { fetchImaPoints, FLORIANOPOLIS_IBGE } from "../lib/sources/ima";

async function main() {
  const points = (await fetchImaPoints())
    .filter((p) => p.municipalityIbge === FLORIANOPOLIS_IBGE)
    .sort(
      (a, b) =>
        a.beachName.localeCompare(b.beachName, "pt") || a.name.localeCompare(b.name, "pt", { numeric: true }),
    );
  const groups = Object.groupBy(points, (p) => p.beachName);
  for (const [beach, list] of Object.entries(groups)) {
    console.log(`${beach} (${list?.length})`);
    for (const p of list ?? [])
      console.log(
        `   ${p.code.slice(0, 8)}  ${p.name.padEnd(12)} ${p.status.padEnd(9)} ${p.lat.toFixed(4)},${p.lon.toFixed(4)}  ${p.locationText.slice(0, 60)}`,
      );
  }
  await writeFile("data/ima-points.json", JSON.stringify(points, null, 2) + "\n");
  console.log(`\n${points.length} pontos em ${Object.keys(groups).length} balneários → data/ima-points.json`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
