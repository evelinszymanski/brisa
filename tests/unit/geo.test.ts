import { describe, expect, it } from "vitest";
import { angleDiffDeg, bearingDeg, centroid, distanceM, facingFromCoast, type LatLon } from "@/lib/geo";

const O: LatLon = [-27.6, -48.4];

describe("geo", () => {
  it("bearingDeg: north, east, south, west", () => {
    expect(bearingDeg(0, 1)).toBe(0);
    expect(bearingDeg(1, 0)).toBe(90);
    expect(bearingDeg(0, -1)).toBe(180);
    expect(bearingDeg(-1, 0)).toBe(270);
  });

  it("angleDiffDeg wraps 359° → 0°", () => {
    expect(angleDiffDeg(359, 1)).toBe(2);
    expect(angleDiffDeg(10, 190)).toBe(180);
    expect(angleDiffDeg(90, 90)).toBe(0);
  });

  it("distanceM: 0.001° of latitude ≈ 111 m", () => {
    expect(distanceM(O, [O[0] + 0.001, O[1]])).toBeGreaterThan(110);
    expect(distanceM(O, [O[0] + 0.001, O[1]])).toBeLessThan(112);
  });

  it("coast drawn from south to north (land on the left = west) → sea to the east (90°)", () => {
    const way: LatLon[] = [
      [O[0] - 0.001, O[1]],
      [O[0], O[1]],
      [O[0] + 0.001, O[1]],
    ];
    const f = facingFromCoast([way], [O], 500);
    expect(f?.deg).toBe(90);
    expect(f?.concentration).toBe(1);
  });

  it("coast drawn from north to south (land to the east) → sea to the west (270°)", () => {
    const way: LatLon[] = [
      [O[0] + 0.001, O[1]],
      [O[0] - 0.001, O[1]],
    ];
    expect(facingFromCoast([way], [O], 500)?.deg).toBe(270);
  });

  it("beach facing north: coast drawn from east to west... (land to the south)", () => {
    // walking west, the right-hand side is north
    const way: LatLon[] = [
      [O[0], O[1] + 0.001],
      [O[0], O[1] - 0.001],
    ];
    expect(facingFromCoast([way], [O], 500)?.deg).toBe(0);
  });

  it("ignores segments far from the points and returns null without segments", () => {
    const far: LatLon[] = [
      [O[0] + 0.5, O[1]],
      [O[0] + 0.501, O[1]],
    ];
    expect(facingFromCoast([far], [O], 500)).toBeNull();
    expect(facingFromCoast([], [O], 500)).toBeNull();
    expect(facingFromCoast([far], [], 500)).toBeNull();
  });

  it("a curved coast has a concentration below 1", () => {
    const bay: LatLon[] = [
      [O[0] - 0.001, O[1] + 0.0005],
      [O[0], O[1]],
      [O[0] + 0.001, O[1] + 0.0005],
    ];
    const f = facingFromCoast([bay], [O], 500);
    expect(f?.concentration).toBeLessThan(1);
    expect(f?.concentration).toBeGreaterThan(0.5);
  });

  it("discards long segments (false link from clipped geometry)", () => {
    const gap: LatLon[] = [
      [O[0], O[1]],
      [O[0] + 0.01, O[1]], // ~1,1 km
    ];
    expect(facingFromCoast([gap], [O], 2000)).toBeNull();
    expect(facingFromCoast([gap], [O], 2000, 2000)?.deg).toBe(90);
  });

  it("centroid", () => {
    expect(
      centroid([
        [-27, -48],
        [-28, -49],
      ]),
    ).toEqual([-27.5, -48.5]);
  });
});
