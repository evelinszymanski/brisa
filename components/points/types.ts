import type { Analysis, WaterStatus } from "@/lib/sources/ima";

export type PointView = {
  code: string;
  name: string;
  short: string | null;
  status: WaterStatus;
  lastSample: string | null;
  stale: boolean;
  locationText: string;
  lat: number;
  lon: number;
  /** null = IMA did not answer; [] = no analyses. */
  analyses: Analysis[] | null;
};

/** A point that is neither suitable nor unsuitable (suspended or undetermined). */
export const isUnclassified = (p: Pick<PointView, "status">) => p.status !== "good" && p.status !== "poor";
