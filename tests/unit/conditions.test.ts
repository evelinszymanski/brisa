import { describe, expect, it } from "vitest";
import { buildConditions, dayHours } from "@/lib/domain/conditions";
import { parseForecast, parseMarine } from "@/lib/sources/meteo";
import { parsePlaces } from "@/lib/places";
import forecastJson from "./../fixtures/meteo-forecast.json";
import marineJson from "./../fixtures/meteo-marine.json";

const forecast = parseForecast(forecastJson, 3);
const marine = parseMarine(marineJson, 3);
const U = "11111111-1111-4111-8111-111111111111";
const mk = (kind: "beach" | "lagoon", facingDeg?: number) =>
  parsePlaces([
    {
      slug: "teste",
      kind,
      name: "Praia Teste",
      region: kind === "lagoon" ? "lagoa" : "leste",
      center: [-27.6, -48.45],
      imaPoints: [U],
      ...(facingDeg !== undefined ? { facingDeg } : {}),
    },
  ])[0]!;

describe("buildConditions (real Open-Meteo fixtures)", () => {
  it("beach: combines weather, wind, sun, rain and sea", () => {
    const c = buildConditions(mk("beach", 105), forecast[0]!, marine[0]!);
    expect(c.date).toBe("2026-12-13");
    expect(c.sea?.waveM).toBe(0.7); // 0,72 arredondado
    expect(c.sea?.stateCode).toBe(3); // 0,5–1,25 m
    expect(c.sea?.exposure).not.toBeNull();
    expect(c.windRelation).not.toBeNull();
    expect(c.beaufort).toBeGreaterThanOrEqual(0);
    expect(c.sunrise?.startsWith("2026-12-13")).toBe(true); // day found by date, not by index 0 (yesterday)
    expect(c.sunset?.startsWith("2026-12-13")).toBe(true);
    expect(c.rain).not.toBeNull();
  });

  it("lagoon: no sea and no offshore/onshore label", () => {
    const c = buildConditions(mk("lagoon"), forecast[0]!, marine[0]!);
    expect(c.sea).toBeNull();
    expect(c.windRelation).toBeNull();
  });

  it("beach without orientation: does not invent the wind label or the wave exposure", () => {
    const c = buildConditions(mk("beach"), forecast[0]!, marine[0]!);
    expect(c.windRelation).toBeNull();
    expect(c.sea?.exposure).toBeNull();
  });

  it("without marine data: no sea section", () => {
    expect(buildConditions(mk("beach", 90), forecast[0]!).sea).toBeNull();
  });
});

describe("dayHours", () => {
  const times = Array.from({ length: 24 }, (_, h) => `2026-12-13T${String(h).padStart(2, "0")}:00`);
  const uv = times.map((_, h) => (h >= 6 && h <= 18 ? h : 0));
  const base = { date: "2026-12-13", sunrise: "2026-12-13T05:11", sunset: "2026-12-13T19:04", times, uv };

  it("from the current hour to the last hour of daylight", () => {
    const h = dayHours({ ...base, now: "2026-12-13T14:30" });
    expect(h[0]?.time).toBe("2026-12-13T14:00");
    expect(h.at(-1)?.time).toBe("2026-12-13T19:00");
  });
  it("at night, shows the whole day (from the first full hour after sunrise)", () => {
    const h = dayHours({ ...base, now: "2026-12-13T22:30" });
    expect(h[0]?.time).toBe("2026-12-13T06:00");
  });
  it("without sunrise/sunset, does not invent hours", () => {
    expect(dayHours({ ...base, sunrise: null, now: "2026-12-13T10:00" })).toEqual([]);
  });
  it("joins waves by time, not by position", () => {
    const h = dayHours({ ...base, now: "2026-12-13T18:00", waveTimes: ["2026-12-13T18:00"], wave: [0.74] });
    expect(h[0]?.waveM).toBe(0.7);
    expect(h[1]?.waveM).toBeNull();
  });
});
