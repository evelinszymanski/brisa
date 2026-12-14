import {
  HEAT_BANDS_MIN_F,
  HEAT_MIN_F,
  UV_AVOID_MIDDAY_FROM,
  UV_BANDS_MIN,
  UV_PROTECT_FROM,
} from "./thresholds";

export type UvBand = "low" | "moderate" | "high" | "veryHigh" | "extreme";

export type UvInfo = {
  /** Integer index (the UVI is presented as a whole number [inema-cptec]). */
  index: number;
  band: UvBand;
  /** The WHO recommends protection from 3. [who-uv] */
  protect: boolean;
  /** The WHO advises avoiding midday from 8. [who-uv] */
  avoidMidday: boolean;
};

export function uvInfo(uv: number): UvInfo {
  const index = Math.max(0, Math.round(uv));
  const band: UvBand =
    index >= UV_BANDS_MIN.extreme
      ? "extreme"
      : index >= UV_BANDS_MIN.veryHigh
        ? "veryHigh"
        : index >= UV_BANDS_MIN.high
          ? "high"
          : index >= UV_BANDS_MIN.moderate
            ? "moderate"
            : "low";
  return { index, band, protect: index >= UV_PROTECT_FROM, avoidMidday: index >= UV_AVOID_MIDDAY_FROM };
}

/** Hour of highest UV in a day. `times` are local times "YYYY-MM-DDTHH:mm" and `date` is "YYYY-MM-DD". */
export function uvPeak(
  times: readonly string[],
  uv: readonly (number | null)[],
  date: string,
): { time: string; uv: number } | null {
  let best: { time: string; uv: number } | null = null;
  times.forEach((t, i) => {
    const v = uv[i];
    if (!t.startsWith(date) || v === null || v === undefined) return;
    if (best === null || v > best.uv) best = { time: t, uv: v };
  });
  return best;
}

const cToF = (c: number) => (c * 9) / 5 + 32;
const fToC = (f: number) => ((f - 32) * 5) / 9;

/**
 * Heat index (Rothfusz regression equation, NWS SR 90-23, error ±1.3 °F) in °C.
 * Only from 80 °F; the WPC adjustments await verification (wpc-heat-adjust). Value for the shade. [rothfusz-1990, nws-heat-safety]
 */
export function heatIndexC(tempC: number, humidityPct: number): number | null {
  const T = cToF(tempC);
  const R = Math.min(100, Math.max(0, humidityPct));
  if (T < HEAT_MIN_F) return null;
  const hi =
    -42.379 +
    2.04901523 * T +
    10.14333127 * R -
    0.22475541 * T * R -
    6.83783e-3 * T * T -
    5.481717e-2 * R * R +
    1.22874e-3 * T * T * R +
    8.5282e-4 * T * R * R -
    1.99e-6 * T * T * R * R;
  return fToC(hi);
}

export type HeatBand = "none" | "caution" | "extremeCaution" | "danger" | "extremeDanger";

/** NWS band for a heat index in °C. */
export function heatBand(heatIndexCelsius: number): HeatBand {
  const f = cToF(heatIndexCelsius);
  if (f >= HEAT_BANDS_MIN_F.extremeDanger) return "extremeDanger";
  if (f >= HEAT_BANDS_MIN_F.danger) return "danger";
  if (f >= HEAT_BANDS_MIN_F.extremeCaution) return "extremeCaution";
  if (f >= HEAT_BANDS_MIN_F.caution) return "caution";
  return "none";
}
