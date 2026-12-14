import { z } from "zod";
import { fetchJson, SourceError, type FetchLike } from "./http";

/**
 * IMA-SC adapter (bathing water). Undocumented endpoints without CORS:
 * use on the server only and with a cache.
 * This file is pure (no Next APIs) so it can be used in scripts and tests.
 */

export const IMA_BASE = "https://balneabilidade.ima.sc.gov.br";
export const FLORIANOPOLIS_IBGE = "4205407";

/** If more than this fraction of records comes in the wrong format, the whole response is rejected. */
const MAX_INVALID_SHARE = 0.1;

export type WaterStatus = "good" | "poor" | "suspended" | "undetermined";
export type RainLevel = "none" | "light" | "moderate" | "heavy" | "unknown";

const STATUS: Record<string, WaterStatus> = {
  PRÓPRIO: "good",
  IMPRÓPRIO: "poor",
  SUSPENSO: "suspended",
  INDETERMINADO: "undetermined",
};

const RAIN: Record<string, RainLevel> = {
  Ausente: "none",
  Fraca: "light",
  Moderada: "moderate",
  Intensa: "heavy",
};

const condicao = z.enum(["PRÓPRIO", "IMPRÓPRIO", "SUSPENSO", "INDETERMINADO"]);
const coord = z
  .string()
  .trim()
  .regex(/^-?\d+(\.\d+)?$/)
  .transform(Number);

const RawPoint = z.object({
  CODIGO: z.string().min(1),
  MUNICIPIO_COD_IBGE: z.string(),
  MUNICIPIO: z.string(),
  PONTO_NOME: z.string(),
  BALNEARIO: z.string(),
  LOCALIZACAO: z.string(),
  LATITUDE: coord,
  LONGITUDE: coord,
  ULTIMA_COLETA: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  CONDICAO: condicao,
});

const RawAnalysis = z.object({
  DATA: z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/),
  CONDICAO: condicao,
  CHUVA: z.string(),
  RESULTADO: z.string(),
  TEMP_AGUA: z.string().nullable(),
});

export type SamplingPoint = {
  code: string;
  municipalityIbge: string;
  /** Point name at IMA, e.g. "Ponto 33" */
  name: string;
  /** Beach name as IMA writes it (inconsistent; never use it to match) */
  beachName: string;
  /** Original IMA location text (PT) */
  locationText: string;
  lat: number;
  lon: number;
  status: WaterStatus;
  /** Date of the last sample (YYYY-MM-DD) or null */
  lastSample: string | null;
};

/** E. coli result in MPN/100 mL. "<10" becomes { value: 10, qualifier: "lt" }. */
export type EcoliResult = { value: number; qualifier: "lt" | "gt" | null };

export type Analysis = {
  /** YYYY-MM-DD */
  date: string;
  status: WaterStatus;
  ecoli: EcoliResult | null;
  rain: RainLevel;
  waterTempC: number | null;
};

export function parseEcoli(raw: string): EcoliResult | null {
  const m = /^\s*([<>])?\s*([\d.]+)\s*$/.exec(raw.replace(",", "."));
  if (!m?.[2]) return null;
  const value = Number(m[2]);
  if (!Number.isFinite(value)) return null;
  return { value, qualifier: m[1] === "<" ? "lt" : m[1] === ">" ? "gt" : null };
}

function brDateToIso(d: string): string {
  const [dd, mm, yyyy] = d.split("/");
  return `${yyyy}-${mm}-${dd}`;
}

/** Validates item by item: tolerates a few broken records but rejects a format change. */
function parseList<T, U>(json: unknown, schema: z.ZodType<T>, map: (t: T) => U, label: string): U[] {
  if (!Array.isArray(json)) throw new SourceError(`${label}: resposta não é uma lista`);
  const ok: U[] = [];
  let invalid = 0;
  for (const item of json) {
    const r = schema.safeParse(item);
    if (r.success) ok.push(map(r.data));
    else invalid++;
  }
  if (json.length > 0 && invalid / json.length > MAX_INVALID_SHARE) {
    throw new SourceError(`${label}: ${invalid} de ${json.length} registros fora do formato esperado`);
  }
  return ok;
}

export function parseImaPoints(json: unknown): SamplingPoint[] {
  return parseList(
    json,
    RawPoint,
    (p) => ({
      code: p.CODIGO,
      municipalityIbge: p.MUNICIPIO_COD_IBGE,
      name: p.PONTO_NOME.trim(),
      beachName: p.BALNEARIO.replace(/\s+/g, " ").trim(),
      locationText: p.LOCALIZACAO.trim(),
      lat: p.LATITUDE,
      lon: p.LONGITUDE,
      status: STATUS[p.CONDICAO] ?? "undetermined",
      lastSample: p.ULTIMA_COLETA,
    }),
    "IMA mapa",
  );
}

export function parseImaAnalyses(json: unknown): Analysis[] {
  return parseList(
    json,
    RawAnalysis,
    (a) => {
      const temp = a.TEMP_AGUA === null ? NaN : Number(a.TEMP_AGUA.replace(",", "."));
      return {
        date: brDateToIso(a.DATA),
        status: STATUS[a.CONDICAO] ?? "undetermined",
        ecoli: parseEcoli(a.RESULTADO),
        rain: RAIN[a.CHUVA.trim()] ?? "unknown",
        waterTempC: Number.isFinite(temp) ? temp : null,
      };
    },
    "IMA análises",
  ).sort((x, y) => y.date.localeCompare(x.date));
}

const form = (body: Record<string, string>): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams(body).toString(),
});

/** All points in SC (filter by municipality with `municipalityIbge`). */
export async function fetchImaPoints(fetchImpl?: FetchLike): Promise<SamplingPoint[]> {
  return parseImaPoints(await fetchJson(`${IMA_BASE}/relatorio/mapa`, form({}), fetchImpl));
}

/** Latest 5 analyses of a point, from most recent to oldest. */
export async function fetchImaAnalyses(code: string, fetchImpl?: FetchLike): Promise<Analysis[]> {
  return parseImaAnalyses(
    await fetchJson(`${IMA_BASE}/relatorio/analisesPonto`, form({ codigo: code }), fetchImpl),
  );
}
