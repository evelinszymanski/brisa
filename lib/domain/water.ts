import type { Analysis, EcoliResult, SamplingPoint } from "@/lib/sources/ima";
import {
  CRITERION_MIN_GOOD,
  CRITERION_WINDOW,
  ECOLI_GOOD_MAX,
  ECOLI_LATEST_MAX,
  STALE_AFTER_DAYS,
} from "./thresholds";

export type WaterLevel = "good" | "partial" | "poor" | "none";

export type WaterSummary = {
  total: number;
  good: number;
  poor: number;
  suspended: number;
  undetermined: number;
  /** Only counts classified points (suitable and unsuitable). "none" = none classified. */
  level: WaterLevel;
  /** Most recent sample across the points (YYYY-MM-DD), or null. */
  lastSample: string | null;
  /** The most recent sample is older than STALE_AFTER_DAYS. */
  stale: boolean;
};

/** Calendar days between two YYYY-MM-DD dates (b − a). */
export function daysBetween(a: string, b: string): number {
  const ms = (s: string) => Date.parse(`${s.slice(0, 10)}T00:00:00Z`);
  return Math.round((ms(b) - ms(a)) / 86_400_000);
}

export function isStale(lastSample: string | null, today: string): boolean {
  return lastSample === null || daysBetween(lastSample, today) > STALE_AFTER_DAYS;
}

export function summarizeWater(
  points: readonly Pick<SamplingPoint, "status" | "lastSample">[],
  today: string,
): WaterSummary {
  const count = (s: SamplingPoint["status"]) => points.filter((p) => p.status === s).length;
  const good = count("good");
  const poor = count("poor");
  const dates = points.flatMap((p) => (p.lastSample ? [p.lastSample] : [])).sort();
  const lastSample = dates.at(-1) ?? null;
  const classified = good + poor;
  const level: WaterLevel = classified === 0 ? "none" : poor === 0 ? "good" : good === 0 ? "poor" : "partial";
  return {
    total: points.length,
    good,
    poor,
    suspended: count("suspended"),
    undetermined: count("undetermined"),
    level,
    lastSample,
    stale: isStale(lastSample, today),
  };
}

/** true = below the limit, false = above, null = the IMA text ("<1000", ">500") does not allow saying. */
export function ecoliAtMost(e: EcoliResult | null, limit: number): boolean | null {
  if (!e) return null;
  if (e.qualifier === null) return e.value <= limit;
  if (e.qualifier === "lt") return e.value <= limit ? true : null;
  return e.value >= limit ? false : null;
}

export type CriterionSummary = {
  /** How many of the latest samples were within 800 MPN/100 mL. */
  underLimit: number;
  /** Samples considered (up to 5). */
  considered: number;
  /** Samples whose text result does not allow saying. */
  unknown: number;
  /** Was the most recent within 2000? null if unknown. */
  latestWithinMax: boolean | null;
  /** Informative only: IMA does the classifying. null with fewer than 5 samples or an unknown result. */
  rule: boolean | null;
};

/** Explains the rule "4 of 5 below 800 and the latest below 2000". Does not replace IMA's classification. */
export function summarizeCriterion(analyses: readonly Pick<Analysis, "ecoli">[]): CriterionSummary {
  const recent = analyses.slice(0, CRITERION_WINDOW); // already ordered from most recent to oldest
  const flags = recent.map((a) => ecoliAtMost(a.ecoli, ECOLI_GOOD_MAX));
  const underLimit = flags.filter((f) => f === true).length;
  const unknown = flags.filter((f) => f === null).length;
  const latest = recent[0] ? ecoliAtMost(recent[0].ecoli, ECOLI_LATEST_MAX) : null;
  const complete = recent.length === CRITERION_WINDOW && unknown === 0 && latest !== null;
  return {
    underLimit,
    considered: recent.length,
    unknown,
    latestWithinMax: latest,
    rule: complete ? underLimit >= CRITERION_MIN_GOOD && latest === true : null,
  };
}
