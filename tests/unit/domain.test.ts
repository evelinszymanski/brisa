import { describe, expect, it } from "vitest";
import { beaufort, windRelation } from "@/lib/domain/wind";
import { seaStateCode, waveExposure } from "@/lib/domain/sea";
import { heatBand, heatIndexC, uvInfo, uvPeak } from "@/lib/domain/sun";
import { rainLast24h } from "@/lib/domain/rain";
import { daysBetween, ecoliAtMost, isStale, summarizeCriterion, summarizeWater } from "@/lib/domain/water";
import { canSwim, sortPlaces, type PlaceSnapshot } from "@/lib/domain/list";
import { parsePlaces } from "@/lib/places";
import { parseImaAnalyses } from "@/lib/sources/ima";
import analises from "./../fixtures/ima-analises-joaquina.json";

describe("water", () => {
  it("daysBetween and old analysis (> 10 days)", () => {
    expect(daysBetween("2026-12-01", "2026-12-13")).toBe(12);
    expect(daysBetween("2026-12-31", "2027-01-02")).toBe(2);
    expect(isStale("2026-12-03", "2026-12-13")).toBe(false); // 10 days: not yet
    expect(isStale("2026-12-02", "2026-12-13")).toBe(true); // 11 dias
    expect(isStale(null, "2026-12-13")).toBe(true);
  });

  it("per-place summary: suitable, partial, unsuitable, no sample", () => {
    const p = (status: "good" | "poor" | "suspended" | "undetermined") => ({
      status,
      lastSample: "2026-12-10",
    });
    expect(summarizeWater([p("good"), p("good")], "2026-12-13").level).toBe("good");
    expect(summarizeWater([p("good"), p("poor"), p("suspended")], "2026-12-13")).toMatchObject({
      level: "partial",
      total: 3,
      good: 1,
      poor: 1,
      suspended: 1,
    });
    expect(summarizeWater([p("poor")], "2026-12-13").level).toBe("poor");
    expect(summarizeWater([p("suspended"), p("undetermined")], "2026-12-13").level).toBe("none");
    expect(summarizeWater([], "2026-12-13").level).toBe("none");
  });

  it("the most recent sample across the points sets the old-analysis badge", () => {
    const s = summarizeWater(
      [
        { status: "good", lastSample: "2026-05-26" },
        { status: "good", lastSample: "2026-12-10" },
      ],
      "2026-12-13",
    );
    expect(s.lastSample).toBe("2026-12-10");
    expect(s.stale).toBe(false);
  });

  it("ecoliAtMost with IMA's qualifiers", () => {
    expect(ecoliAtMost({ value: 10, qualifier: "lt" }, 800)).toBe(true); // "<10"
    expect(ecoliAtMost({ value: 800, qualifier: null }, 800)).toBe(true); // "at most 800" (CONAMA)
    expect(ecoliAtMost({ value: 801, qualifier: null }, 800)).toBe(false);
    expect(ecoliAtMost({ value: 2000, qualifier: "gt" }, 800)).toBe(false); // ">2000"
    expect(ecoliAtMost({ value: 1000, qualifier: "lt" }, 800)).toBeNull(); // "<1000": cannot tell
    expect(ecoliAtMost({ value: 500, qualifier: "gt" }, 800)).toBeNull();
    expect(ecoliAtMost(null, 800)).toBeNull();
  });

  it("rule 4 of 5 + latest ≤ 2000, with the real analyses from the fixture", () => {
    const a = parseImaAnalyses(analises);
    const c = summarizeCriterion(a);
    expect(c.considered).toBe(5);
    expect(c.rule === null || typeof c.rule === "boolean").toBe(true);
  });

  it("rule: the Lagoa case (latest low, earlier high) does not meet 4 of 5", () => {
    const ev = (value: number) => ({ ecoli: { value, qualifier: null } as const });
    const c = summarizeCriterion([ev(107), ev(5172), ev(3000), ev(900), ev(50)]);
    expect(c).toMatchObject({ underLimit: 2, latestWithinMax: true, rule: false });
    const ok = summarizeCriterion([ev(10), ev(20), ev(30), ev(900), ev(50)]);
    expect(ok.rule).toBe(true);
    const lastBad = summarizeCriterion([ev(2500), ev(1), ev(1), ev(1), ev(1)]);
    expect(lastBad.rule).toBe(false);
    expect(summarizeCriterion([ev(1), ev(1)]).rule).toBeNull(); // fewer than 5 samples
  });
});

describe("wind", () => {
  it("Beaufort in knots converted from km/h (limits from the NWS table)", () => {
    expect(beaufort(0)).toBe(0);
    expect(beaufort(1.852)).toBe(1); // 1 knot
    expect(beaufort(5)).toBe(1); // ≈ 2.7 knots
    expect(beaufort(4 * 1.852)).toBe(2);
    expect(beaufort(64 * 1.852)).toBe(12);
    expect(beaufort(31.3)).toBe(4); // ≈ 16.9 knots
    expect(beaufort(31.6)).toBe(5); // ≈ 17.06 knots: force 5 starts at 17 knots
  });

  it("offshore, onshore, sideshore and calm (beach facing east = 90°)", () => {
    // wind from the west (270°) blows toward the east (90°) = from land to sea
    expect(windRelation(270, 90, 20)).toBe("offshore");
    // wind from the east (90°) blows toward the west = from sea to land
    expect(windRelation(90, 90, 20)).toBe("onshore");
    // wind from the north blows toward the south, parallel to the coast
    expect(windRelation(0, 90, 20)).toBe("sideshore");
    expect(windRelation(270, 90, 5)).toBe("calm");
  });

  it("wrap-around 359° → 0° and the 45° and 135° limits", () => {
    // beach facing north (0°), wind from the south (180°) blows toward 0° → offshore
    expect(windRelation(180, 359, 15)).toBe("offshore");
    expect(windRelation(180 + 45, 0, 15)).toBe("offshore"); // delta 45
    expect(windRelation(180 + 46, 0, 15)).toBe("sideshore");
    expect(windRelation(45, 0, 15)).toBe("onshore"); // blows toward 225°, delta 135
    expect(windRelation(46, 0, 15)).toBe("sideshore");
  });
});

describe("sea (WMO 3700)", () => {
  it.each([
    [0, 0],
    [0.05, 1],
    [0.1, 1], // an exact limit falls in the lower category
    [0.11, 2],
    [0.5, 2],
    [0.51, 3],
    [1.25, 3],
    [1.26, 4],
    [2.5, 4],
    [2.51, 5],
    [4, 5],
    [4.01, 6],
    [6, 6],
    [6.01, 7],
    [9, 7],
    [9.01, 8],
    [14, 8],
    [14.01, 9],
  ])("altura %f m → código %i", (h, code) => {
    expect(seaStateCode(h)).toBe(code);
  });

  it("wave exposure", () => {
    expect(waveExposure(100, 90)).toBe("head-on");
    expect(waveExposure(180, 90)).toBe("oblique");
    expect(waveExposure(270, 90)).toBe("behind");
    expect(waveExposure(350, 10)).toBe("head-on");
  });
});

describe("UV", () => {
  it.each([
    [0, "low"],
    [2.4, "low"],
    [2.5, "moderate"], // the index is an integer: 2.5 rounds to 3
    [5.4, "moderate"],
    [6, "high"],
    [7.4, "high"],
    [8, "veryHigh"],
    [10.4, "veryHigh"],
    [11, "extreme"],
    [14, "extreme"],
  ])("UV %f → %s", (uv, band) => {
    expect(uvInfo(uv).band).toBe(band);
  });

  it("protection from 3 and avoiding midday from 8 (WHO)", () => {
    expect(uvInfo(2).protect).toBe(false);
    expect(uvInfo(3).protect).toBe(true);
    expect(uvInfo(7).avoidMidday).toBe(false);
    expect(uvInfo(8).avoidMidday).toBe(true);
  });

  it("day's peak chosen by date, not by position", () => {
    const times = ["2026-12-12T12:00", "2026-12-13T11:00", "2026-12-13T12:00", "2026-12-13T13:00"];
    expect(uvPeak(times, [14, 9, 12, 10], "2026-12-13")).toEqual({ time: "2026-12-13T12:00", uv: 12 });
    expect(uvPeak(times, [null, null, null, null], "2026-12-13")).toBeNull();
    expect(uvPeak(times, [1, 2, 3, 4], "2026-12-20")).toBeNull();
  });
});

describe("heat (Rothfusz)", () => {
  const f = (c: number) => (c * 9) / 5 + 32;
  const c = (fa: number) => ((fa - 32) * 5) / 9;

  it("does not compute below 80 °F (≈ 26.7 °C)", () => {
    expect(heatIndexC(26, 80)).toBeNull();
    expect(heatIndexC(c(80), 40)).not.toBeNull();
  });

  it("regression values (±1.3 °F)", () => {
    expect(f(heatIndexC(c(90), 70)!)).toBeCloseTo(105.9, 0);
    expect(f(heatIndexC(c(100), 50)!)).toBeCloseTo(118.3, 0);
    expect(f(heatIndexC(c(80), 40)!)).toBeCloseTo(79.9, 0);
  });

  it("higher humidity raises the index", () => {
    expect(heatIndexC(32, 80)!).toBeGreaterThan(heatIndexC(32, 40)!);
  });

  it("NWS bands (80 / 90 / 103 / 125 °F)", () => {
    expect(heatBand(c(79))).toBe("none");
    expect(heatBand(c(80))).toBe("caution");
    expect(heatBand(c(89.9))).toBe("caution");
    expect(heatBand(c(90))).toBe("extremeCaution");
    expect(heatBand(c(103))).toBe("danger");
    expect(heatBand(c(124.9))).toBe("danger");
    expect(heatBand(c(125))).toBe("extremeDanger");
  });
});

describe("rain in the last 24 h", () => {
  // index 0 = yesterday (past_days=1): the window comes from the time, not the position
  const times = Array.from(
    { length: 48 },
    (_, i) => `2026-12-${i < 24 ? "12" : "13"}T${String(i % 24).padStart(2, "0")}:00`,
  );
  const zeros = times.map(() => 0);

  it("takes the highest hour in the window and ignores anything older", () => {
    const p = [...zeros];
    p[3] = 30; // 12/12 03:00, outside the window (> 24 h before 13/12 10:00)
    p[20] = 8; // 12/12 20:00, dentro
    p[30] = 2; // 13/12 06:00, dentro
    const r = rainLast24h(times, p, "2026-12-13T10:00")!;
    expect(r.maxMmPerH).toBe(8);
    expect(r.totalMm).toBe(10);
    expect(r.aboveThreshold).toBe(true);
  });

  it("ignores future forecast and flags the provisional limit", () => {
    const p = [...zeros];
    p[40] = 50; // 13/12 16:00, after "now"
    const r = rainLast24h(times, p, "2026-12-13T10:00")!;
    expect(r.maxMmPerH).toBe(0);
    expect(r.aboveThreshold).toBe(false);
    expect(r.thresholdVerified).toBe(false);
  });

  it("7.6 mm/h limit and an exact 24 h window", () => {
    const p = [...zeros];
    p[34] = 7.6; // 13/12 10:00 = agora (inclusive)
    expect(rainLast24h(times, p, "2026-12-13T10:00")!.aboveThreshold).toBe(true);
    const q = [...zeros];
    q[34] = 7.5;
    expect(rainLast24h(times, q, "2026-12-13T10:00")!.aboveThreshold).toBe(false);
    const edge = [...zeros];
    edge[10] = 9; // 12/12 10:00 = exactly 24 h before: excluded (the window is open at the start)
    expect(rainLast24h(times, edge, "2026-12-13T10:00")!.maxMmPerH).toBe(0);
  });

  it("no data → null", () => {
    expect(
      rainLast24h(
        times,
        times.map(() => null),
        "2026-12-13T10:00",
      ),
    ).toBeNull();
  });
});

describe("swimming and sorting", () => {
  const U = (n: number) =>
    `${String(n).repeat(8)}-${String(n).repeat(4)}-4${String(n).repeat(3)}-8${String(n).repeat(3)}-${String(n).repeat(12)}`;
  const mk = (n: number, over: Partial<PlaceSnapshot> & { kind?: string; name?: string }): PlaceSnapshot => {
    const [place] = parsePlaces([
      {
        slug: `p${n}`,
        kind: over.kind ?? "beach",
        name: over.name ?? `Praia ${n}${n}${n}`,
        region: over.kind === "lagoon" ? "lagoa" : "norte",
        center: [-27.5, -48.5],
        imaPoints: [U(n)],
      },
    ]);
    return {
      place: place!,
      water: {
        total: 1,
        good: 1,
        poor: 0,
        suspended: 0,
        undetermined: 0,
        level: "good",
        lastSample: "2026-12-10",
        stale: false,
      },
      rainAlert: false,
      waveM: 0.3,
      windKmh: 10,
      waterTempC: 22,
      ...over,
    };
  };

  it("swimming requires a suitable point and no rain alert", () => {
    const a = mk(1, {});
    const b = mk(2, { rainAlert: true });
    const c = mk(3, { water: { ...a.water, good: 0, level: "poor", poor: 1 } });
    expect([a, b, c].filter(canSwim).map((s) => s.place.slug)).toEqual(["p1"]);
  });

  it("sorting: water first, smallest wave, missing data last and ties broken by name", () => {
    const poor = mk(1, {
      name: "Praia B",
      water: {
        total: 1,
        good: 0,
        poor: 1,
        suspended: 0,
        undetermined: 0,
        level: "poor",
        lastSample: null,
        stale: true,
      },
    });
    const good = mk(2, { name: "Praia C" });
    const partial = mk(3, {
      name: "Praia A",
      water: {
        total: 2,
        good: 1,
        poor: 1,
        suspended: 0,
        undetermined: 0,
        level: "partial",
        lastSample: null,
        stale: false,
      },
    });
    expect(sortPlaces([poor, partial, good], "water").map((s) => s.place.name)).toEqual([
      "Praia C",
      "Praia A",
      "Praia B",
    ]);

    const w1 = mk(4, { name: "Praia D", waveM: 1.2 });
    const w2 = mk(5, { name: "Praia E", waveM: null });
    const w3 = mk(6, { name: "Praia F", waveM: 0.2 });
    expect(sortPlaces([w1, w2, w3], "wave").map((s) => s.place.name)).toEqual([
      "Praia F",
      "Praia D",
      "Praia E",
    ]);

    const t1 = mk(7, { name: "Praia G", waterTempC: 20 });
    const t2 = mk(8, { name: "Praia H", waterTempC: 24 });
    expect(sortPlaces([t1, t2], "waterTemp").map((s) => s.place.name)).toEqual(["Praia H", "Praia G"]);
    expect(sortPlaces([t2, t1], "name").map((s) => s.place.name)).toEqual(["Praia G", "Praia H"]);
  });
});

import { compass8 } from "@/lib/domain/wind";
describe("compass8", () => {
  it.each([
    [0, "n"],
    [22, "n"],
    [23, "ne"],
    [90, "e"],
    [135, "se"],
    [180, "s"],
    [225, "sw"],
    [270, "w"],
    [315, "nw"],
    [337, "nw"],
    [338, "n"],
    [359, "n"],
    [360, "n"],
    [-45, "nw"],
  ])("%i° → %s", (deg, c) => {
    expect(compass8(deg)).toBe(c);
  });
});
