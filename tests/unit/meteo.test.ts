import { describe, expect, it } from "vitest";
import forecast from "../fixtures/meteo-forecast.json";
import marine from "../fixtures/meteo-marine.json";
import { forecastUrl, parseForecast, parseMarine } from "@/lib/sources/meteo";
import { SourceError } from "@/lib/sources/http";

describe("Open-Meteo", () => {
  it("accepts the real responses (3 locations)", () => {
    expect(parseForecast(forecast, 3)).toHaveLength(3);
    expect(parseMarine(marine, 3)).toHaveLength(3);
  });

  it("accepts a single-location response (object, not list)", () => {
    expect(parseForecast(forecast[0], 1)).toHaveLength(1);
  });

  it("rejects a number of locations different from the one requested", () => {
    expect(() => parseForecast(forecast, 2)).toThrow(SourceError);
  });

  it("rejects an API error response", () => {
    expect(() => parseForecast({ error: true, reason: "Parameter invalid" }, 1)).toThrow(/Parameter invalid/);
  });

  it("rejects a variable with the wrong type", () => {
    const bad = structuredClone(forecast);
    (bad[0]!.current as Record<string, unknown>).uv_index = "alto";
    expect(() => parseForecast(bad, 3)).toThrow(SourceError);
  });

  it("builds the URL with several coordinates, the Brasília time zone and the previous 24 h", () => {
    const url = new URL(
      forecastUrl([
        { lat: -27.6286, lon: -48.4483 },
        { lat: -27.6, lon: -48.43 },
      ]),
    );
    expect(url.searchParams.get("latitude")).toBe("-27.6286,-27.6000");
    expect(url.searchParams.get("timezone")).toBe("America/Sao_Paulo");
    expect(url.searchParams.get("past_days")).toBe("1");
  });
});
