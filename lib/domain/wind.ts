import { angleDiffDeg } from "@/lib/geo";
import {
  BEAUFORT_MIN_KNOTS,
  CALM_WIND_KMH,
  KMH_PER_KNOT,
  OFFSHORE_MAX_DELTA,
  ONSHORE_MIN_DELTA,
} from "./thresholds";

export type WindRelation = "calm" | "offshore" | "onshore" | "sideshore";

/** Beaufort force (0 to 12) from km/h. Number only: the official PT and ES names await verification (FONTES.md, section 6). */
export function beaufort(kmh: number): number {
  const knots = kmh / KMH_PER_KNOT;
  let force = 0;
  BEAUFORT_MIN_KNOTS.forEach((min, i) => {
    if (knots >= min) force = i;
  });
  return force;
}

/**
 * Wind relative to the coast (beaches only). `facingDeg` = where the beach faces (the sea).
 * `windFromDeg` = where the wind blows from. Purely geometric definition (brisa-metodo).
 */
export function windRelation(windFromDeg: number, facingDeg: number, speedKmh: number): WindRelation {
  if (speedKmh <= CALM_WIND_KMH) return "calm";
  const windToDeg = (windFromDeg + 180) % 360;
  const delta = angleDiffDeg(windToDeg, facingDeg);
  if (delta <= OFFSHORE_MAX_DELTA) return "offshore";
  if (delta >= ONSHORE_MIN_DELTA) return "onshore";
  return "sideshore";
}

export type Compass8 = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";
const COMPASS: readonly Compass8[] = ["n", "ne", "e", "se", "s", "sw", "w", "nw"];

/** Direction in degrees → cardinal/intercardinal point (45° sectors centered on 0°, 45°…). */
export function compass8(deg: number): Compass8 {
  return COMPASS[Math.round((((deg % 360) + 360) % 360) / 45) % 8] as Compass8;
}
