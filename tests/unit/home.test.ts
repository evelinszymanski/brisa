import { describe, expect, it } from "vitest";
import {
  highestUvPeak,
  regionLevel,
  summarizeRegions,
  summarizeWaterTotals,
  summarizeWeather,
  type HomeItem,
} from "@/lib/domain/home";
import type { WaterSummary } from "@/lib/domain/water";

const water = (over: Partial<WaterSummary>): WaterSummary => ({
  total: 0,
  good: 0,
  poor: 0,
  suspended: 0,
  undetermined: 0,
  level: "none",
  lastSample: null,
  stale: false,
  ...over,
});

const item = (
  region: HomeItem["place"]["region"],
  w: WaterSummary | null,
  conditions: HomeItem["conditions"] = null,
  kind: HomeItem["place"]["kind"] = "beach",
): HomeItem => ({ place: { kind, region }, water: w, conditions });

describe("home summaries", () => {
  it("water totals add the points of every place and track the sample dates", () => {
    const totals = summarizeWaterTotals([
      item("norte", water({ total: 5, good: 3, poor: 1, lastSample: "2026-12-10" })),
      item("sul", water({ total: 2, good: 2, lastSample: "2026-12-03" })),
      item("leste", null),
    ]);
    expect(totals).toEqual({
      good: 5,
      poor: 1,
      total: 7,
      none: 1,
      firstSample: "2026-12-03",
      lastSample: "2026-12-10",
    });
  });

  it("water totals of nothing are zero with no dates", () => {
    expect(summarizeWaterTotals([])).toMatchObject({
      total: 0,
      none: 0,
      firstSample: null,
      lastSample: null,
    });
  });

  it("picks the highest UV peak across places", () => {
    const peak = (uv: number, time: string) => ({ uvPeak: { uv, time } }) as HomeItem["conditions"];
    const items = [
      item("norte", null, peak(7, "2026-12-14T12:00")),
      item("sul", null, peak(9.4, "2026-12-14T13:00")),
      item("leste", null, null),
    ];
    expect(highestUvPeak(items)).toEqual({ uv: 9.4, time: "2026-12-14T13:00" });
    expect(highestUvPeak([item("norte", null)])).toBeNull();
  });

  it("weather: worst rain and mean temperatures, ignoring missing values", () => {
    const c = (air: number | null, rain: number | null, sea: number | null) =>
      ({
        airTempC: air,
        rain: rain === null ? null : { maxMmPerH: rain },
        sea: sea === null ? null : { waterTempC: sea },
      }) as HomeItem["conditions"];
    const weather = summarizeWeather([
      item("norte", null, c(30, 2, 22)),
      item("sul", null, c(26, 5, null)),
      item("leste", null, null),
    ]);
    expect(weather).toEqual({ maxRainMmPerH: 5, airTempC: 28, seaTempC: 22 });
    expect(summarizeWeather([])).toEqual({ maxRainMmPerH: 0, airTempC: null, seaTempC: null });
  });

  it("groups only beaches by region and skips empty regions", () => {
    const good = water({ level: "good" });
    const poor = water({ level: "poor" });
    const regions = summarizeRegions([
      item("norte", good),
      item("norte", poor),
      item("norte", null),
      item("sul", good),
      item("lagoa", good, null, "lagoon"),
    ]);
    expect(regions).toEqual([
      { region: "norte", count: 3, good: 1, poor: 1, none: 1 },
      { region: "sul", count: 1, good: 1, poor: 0, none: 0 },
    ]);
  });

  it("region status: all, some, none suitable, or no data", () => {
    expect(regionLevel({ good: 5, poor: 0, count: 5 })).toBe("good");
    expect(regionLevel({ good: 3, poor: 1, count: 5 })).toBe("partial");
    expect(regionLevel({ good: 0, poor: 2, count: 5 })).toBe("poor");
    expect(regionLevel({ good: 0, poor: 0, count: 5 })).toBe("none");
  });
});
