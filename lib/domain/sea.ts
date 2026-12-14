import { angleDiffDeg } from "@/lib/geo";
import { SEA_STATE_MAX_M, WAVE_BEHIND_MIN_DELTA, WAVE_HEAD_ON_MAX_DELTA } from "./thresholds";

/** WMO code 3700 (0 to 9) from the significant height (m). A value exactly at a limit falls in the lower category. [wmo-3700] */
export function seaStateCode(heightM: number): number {
  const i = SEA_STATE_MAX_M.findIndex((max) => heightM <= max);
  return i === -1 ? 9 : i;
}

export type WaveExposure = "head-on" | "oblique" | "behind";

/** Angle between where the waves come from and where the beach faces. Geometry only, no surf prediction. */
export function waveExposure(waveFromDeg: number, facingDeg: number): WaveExposure {
  const delta = angleDiffDeg(waveFromDeg, facingDeg);
  if (delta <= WAVE_HEAD_ON_MAX_DELTA) return "head-on";
  if (delta >= WAVE_BEHIND_MIN_DELTA) return "behind";
  return "oblique";
}
