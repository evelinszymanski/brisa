/**
 * All domain thresholds, each with its source (IDs from docs/FONTES.md).
 * A value without a verified source is marked PROVISIONAL and the site text does not use it as fact.
 */

// ── Bathing water ────────────────────────────────────────────────────────────
/** E. coli, MPN/100 mL. CONAMA 274/2000 art. 2 §1 c) "at most 800" (the IMA portal writes "below 800"). [conama-274, ima-portal] */
export const ECOLI_GOOD_MAX = 800;
/** Latest sample: unsuitable if "above 2000" (CONAMA §4 b). [conama-274, ima-portal] */
export const ECOLI_LATEST_MAX = 2000;
/** IMA looks at the last 5 samples and requires 4 below the limit. [ima-portal] */
export const CRITERION_WINDOW = 5;
export const CRITERION_MIN_GOOD = 4;
/** Brisa's own rule: a sample older than this gets the "old analysis" badge. In season, sampling is weekly. [ima-cronograma] */
export const STALE_AFTER_DAYS = 10;

// ── Rain ─────────────────────────────────────────────────────────────────────
/** PROVISIONAL (ams-heavy-rain pending): 7.6 mm/h. Until verified, the text only shows the value in mm. */
export const RAIN_HEAVY_MM_PER_H = 7.6;
export const RAIN_THRESHOLD_VERIFIED = false;
export const RAIN_WINDOW_HOURS = 24;

// ── Wind ─────────────────────────────────────────────────────────────────────
/** Up to this value the wind shows as "calm" and gets no direction label. Beaufort 1 ≈ 1–3 knots. [nws-beaufort] */
export const CALM_WIND_KMH = 5;
/** Brisa's method (angle to the sea ≤ 45° = offshore; ≥ 135° = onshore). [brisa-metodo] */
export const OFFSHORE_MAX_DELTA = 45;
export const ONSHORE_MIN_DELTA = 135;
export const KMH_PER_KNOT = 1.852;
/** Lower limit of each Beaufort force, in knots (force 0 to 12). [nws-beaufort] */
export const BEAUFORT_MIN_KNOTS = [0, 1, 4, 7, 11, 17, 22, 28, 34, 41, 48, 56, 64] as const;

// ── Sea ───────────────────────────────────────────────────────────────────────
/** Upper limit (m, inclusive) of each WMO code 3700 category, 0 to 8; above the last one is 9. [wmo-3700] */
export const SEA_STATE_MAX_M = [0, 0.1, 0.5, 1.25, 2.5, 4, 6, 9, 14] as const;
/** Same method as the wind, applied to the direction the waves come from. [brisa-metodo] */
export const WAVE_HEAD_ON_MAX_DELTA = 45;
export const WAVE_BEHIND_MIN_DELTA = 135;

// ── UV ────────────────────────────────────────────────────────────────────────
/** Lower limit of each band (integer index): low 0–2, moderate 3–5, high 6–7, very high 8–10, extreme 11+. [inema-cptec, aemet-uv, epa-uv] */
export const UV_BANDS_MIN = { low: 0, moderate: 3, high: 6, veryHigh: 8, extreme: 11 } as const;
/** The WHO recommends protection from 3 and avoiding midday from 8. [who-uv] */
export const UV_PROTECT_FROM = 3;
export const UV_AVOID_MIDDAY_FROM = 8;

// ── Heat ─────────────────────────────────────────────────────────────────────
/** The index is only computed from 80 °F (≈ 27 °C), where the "Caution" band begins. [nws-heat-ama] */
export const HEAT_MIN_F = 80;
/** Lower limit of each band, in °F: caution 80, extreme caution 90, danger 103, extreme danger 125. [nws-heat-ama] */
export const HEAT_BANDS_MIN_F = { caution: 80, extremeCaution: 90, danger: 103, extremeDanger: 125 } as const;
/** Error of the Rothfusz equation. [rothfusz-1990] */
export const HEAT_ERROR_F = 1.3;
