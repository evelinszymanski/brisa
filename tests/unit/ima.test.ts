import { describe, expect, it } from "vitest";
import mapa from "../fixtures/ima-mapa.json";
import analises from "../fixtures/ima-analises-joaquina.json";
import { FLORIANOPOLIS_IBGE, parseEcoli, parseImaAnalyses, parseImaPoints } from "@/lib/sources/ima";
import { SourceError } from "@/lib/sources/http";

describe("IMA · list of points", () => {
  const points = parseImaPoints(mapa);

  it("accepts the whole real response", () => {
    expect(points).toHaveLength(mapa.length);
  });

  it("filters Florianópolis by IBGE code", () => {
    const floripa = points.filter((p) => p.municipalityIbge === FLORIANOPOLIS_IBGE);
    expect(floripa.length).toBeGreaterThan(70);
    expect(floripa.every((p) => p.lat < -27 && p.lat > -28 && p.lon < -48 && p.lon > -49)).toBe(true);
  });

  it("normalizes status, coordinates and whitespace in the name", () => {
    const p = points.find((x) => x.code === "b92ecc90-45d3-4988-9076-d253c2406ffa");
    expect(p).toMatchObject({ name: "Ponto 33", beachName: "Praia da Joaquina", status: "good" });
    expect(p?.lat).toBeCloseTo(-27.6286, 3);
    expect(points.some((x) => /\s{2}/.test(x.beachName))).toBe(false);
  });

  it("rejects a response that is not a list", () => {
    expect(() => parseImaPoints({ erro: true })).toThrow(SourceError);
  });

  it("rejects a format change (many invalid records)", () => {
    const broken = mapa.map((p) => ({ ...p, CONDICAO: "OUTRA COISA" }));
    expect(() => parseImaPoints(broken)).toThrow(/fora do formato/);
  });

  it("tolerates a few broken records", () => {
    const one = [{ ...mapa[0], LATITUDE: "abc" }, ...mapa.slice(1)];
    expect(parseImaPoints(one)).toHaveLength(mapa.length - 1);
  });
});

describe("IMA · analyses of a point", () => {
  const list = parseImaAnalyses(analises);

  it("converts date, rain, E. coli and temperature", () => {
    expect(list).toHaveLength(5);
    expect(list[0]).toEqual({
      date: "2026-12-08",
      status: "good",
      ecoli: { value: 10, qualifier: null },
      rain: "none",
      waterTempC: 23,
    });
    expect(list[1]?.ecoli).toEqual({ value: 10, qualifier: "lt" });
    expect(list[1]?.rain).toBe("moderate");
  });

  it("sorts from most recent to oldest", () => {
    expect(list.map((a) => a.date)).toEqual([...list.map((a) => a.date)].sort().reverse());
  });
});

describe("parseEcoli", () => {
  it.each([
    ["10", { value: 10, qualifier: null }],
    ["<10", { value: 10, qualifier: "lt" }],
    [">24196", { value: 24196, qualifier: "gt" }],
    [" 5172 ", { value: 5172, qualifier: null }],
    ["", null],
    ["n/d", null],
  ])("%j → %j", (raw, expected) => {
    expect(parseEcoli(raw)).toEqual(expected);
  });
});
