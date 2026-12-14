import { fetchImaPoints, FLORIANOPOLIS_IBGE } from "@/lib/sources/ima";
import { fetchForecast } from "@/lib/sources/meteo";

/** Source health: 200 if IMA and Open-Meteo answered in the expected format, 503 otherwise. No personal data. */
export async function GET() {
  const [ima, meteo] = await Promise.allSettled([
    fetchImaPoints().then((p) => p.filter((x) => x.municipalityIbge === FLORIANOPOLIS_IBGE).length),
    fetchForecast([{ lat: -27.6286, lon: -48.4483 }]).then((r) => r.length),
  ]);
  const body = {
    ima: ima.status === "fulfilled" ? { ok: true, points: ima.value } : { ok: false },
    openMeteo: meteo.status === "fulfilled" ? { ok: true } : { ok: false },
  };
  return Response.json(body, {
    status: body.ima.ok && body.openMeteo.ok ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
