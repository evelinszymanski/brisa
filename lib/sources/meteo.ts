import { z } from "zod";
import { fetchJson, SourceError, type FetchLike } from "./http";

/**
 * Open-Meteo adapter (Forecast and Marine). CC BY 4.0 license,
 * attribution "Weather data by Open-Meteo.com", non-commercial use.
 * Several coordinates in a single call; the response comes in the same order.
 * Pure file (no Next APIs).
 */

export type Coord = { lat: number; lon: number };

const TZ = "America/Sao_Paulo";

export const FORECAST_VARS = {
  current: [
    "temperature_2m",
    "relative_humidity_2m",
    "apparent_temperature",
    "precipitation",
    "weather_code",
    "uv_index",
    "wind_speed_10m",
    "wind_direction_10m",
    "wind_gusts_10m",
  ],
  hourly: [
    "temperature_2m",
    "relative_humidity_2m",
    "precipitation",
    "uv_index",
    "wind_speed_10m",
    "wind_direction_10m",
    "wind_gusts_10m",
  ],
  daily: ["uv_index_max", "sunrise", "sunset", "precipitation_sum"],
} as const;

export const MARINE_VARS = {
  current: [
    "wave_height",
    "wave_direction",
    "wave_period",
    "sea_surface_temperature",
    "sea_level_height_msl",
  ],
  hourly: ["wave_height", "wave_direction", "wave_period", "sea_surface_temperature", "sea_level_height_msl"],
} as const;

const num = z.number().nullable();
const series = z.array(num);
const times = z.array(z.string());

/** Builds the "shape" of a block with the requested variables (numeric and possibly null). */
function fields<const K extends readonly string[], S extends z.ZodType>(keys: K, schema: S) {
  return Object.fromEntries(keys.map((k) => [k, schema])) as Record<K[number], S>;
}

const Location = z.object({ latitude: z.number(), longitude: z.number() });

const ForecastLocation = Location.extend({
  current: z.object({ time: z.string(), ...fields(FORECAST_VARS.current, num) }),
  hourly: z.object({ time: times, ...fields(FORECAST_VARS.hourly, series) }),
  daily: z.object({
    time: times,
    uv_index_max: series,
    precipitation_sum: series,
    sunrise: times,
    sunset: times,
  }),
});

const MarineLocation = Location.extend({
  current: z.object({ time: z.string(), ...fields(MARINE_VARS.current, num) }),
  hourly: z.object({ time: times, ...fields(MARINE_VARS.hourly, series) }),
});

export type ForecastLocation = z.infer<typeof ForecastLocation>;
export type MarineLocation = z.infer<typeof MarineLocation>;

/** One coordinate comes back as an object; several, as a list. Normalizes to a list. */
function parseMany<T>(json: unknown, schema: z.ZodType<T>, label: string, expected: number): T[] {
  if (json && typeof json === "object" && "error" in json) {
    throw new SourceError(`${label}: ${String((json as { reason?: unknown }).reason ?? "erro")}`);
  }
  const list = Array.isArray(json) ? json : [json];
  const r = z.array(schema).safeParse(list);
  if (!r.success) throw new SourceError(`${label}: formato inesperado (${r.error.issues[0]?.message})`);
  if (r.data.length !== expected) {
    throw new SourceError(`${label}: ${r.data.length} locais na resposta, ${expected} pedidos`);
  }
  return r.data;
}

export const parseForecast = (json: unknown, expected: number) =>
  parseMany(json, ForecastLocation, "Open-Meteo forecast", expected);
export const parseMarine = (json: unknown, expected: number) =>
  parseMany(json, MarineLocation, "Open-Meteo marine", expected);

function coordsParams(coords: Coord[]) {
  if (coords.length === 0) throw new Error("Nenhuma coordenada");
  return {
    latitude: coords.map((c) => c.lat.toFixed(4)).join(","),
    longitude: coords.map((c) => c.lon.toFixed(4)).join(","),
    timezone: TZ,
  };
}

const qs = (o: Record<string, string>) => new URLSearchParams(o).toString();

export function forecastUrl(coords: Coord[]): string {
  return `https://api.open-meteo.com/v1/forecast?${qs({
    ...coordsParams(coords),
    current: FORECAST_VARS.current.join(","),
    hourly: FORECAST_VARS.hourly.join(","),
    daily: FORECAST_VARS.daily.join(","),
    past_days: "1", // rain of the last 24 h (heavy rain alert)
    forecast_days: "2",
  })}`;
}

export function marineUrl(coords: Coord[]): string {
  return `https://marine-api.open-meteo.com/v1/marine?${qs({
    ...coordsParams(coords),
    current: MARINE_VARS.current.join(","),
    hourly: MARINE_VARS.hourly.join(","),
    forecast_days: "2",
  })}`;
}

export async function fetchForecast(coords: Coord[], fetchImpl?: FetchLike) {
  return parseForecast(await fetchJson(forecastUrl(coords), {}, fetchImpl), coords.length);
}

/** Beaches only: Marine is an open-sea model and does not apply to lagoons. */
export async function fetchMarine(coords: Coord[], fetchImpl?: FetchLike) {
  return parseMarine(await fetchJson(marineUrl(coords), {}, fetchImpl), coords.length);
}
