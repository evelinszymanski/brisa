/**
 * Coastline geometry (pure functions).
 *
 * OpenStreetMap convention: in `natural=coastline` the land is on the LEFT of the
 * drawing direction and the sea on the RIGHT. So the sea-side normal of each
 * segment is the segment vector rotated 90° clockwise.
 */
export type LatLon = readonly [lat: number, lon: number];

const R_EARTH_M = 6_371_008.8;
const toRad = (d: number) => (d * Math.PI) / 180;
const toDeg = (r: number) => (r * 180) / Math.PI;

/** Local projection (m) around an origin: x = east, y = north. */
export function toLocal(origin: LatLon, p: LatLon): { x: number; y: number } {
  const x = toRad(p[1] - origin[1]) * Math.cos(toRad(origin[0])) * R_EARTH_M;
  const y = toRad(p[0] - origin[0]) * R_EARTH_M;
  return { x, y };
}

export function distanceM(a: LatLon, b: LatLon): number {
  const { x, y } = toLocal(a, b);
  return Math.hypot(x, y);
}

/** Bearing in degrees (0 = north, 90 = east) of a vector (x east, y north). */
export function bearingDeg(x: number, y: number): number {
  return (toDeg(Math.atan2(x, y)) + 360) % 360;
}

/** Smallest angular difference, 0 to 180. */
export function angleDiffDeg(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

export type Facing = {
  /** Direction the beach "faces" (bearing of the sea), 0 to 359. */
  deg: number;
  /** 0 to 1: 1 = straight coast; near 0 = curved or ambiguous coast. */
  concentration: number;
  /** How many segments went into the calculation. */
  segments: number;
};

/**
 * Orientation toward the sea from coastlines (each line is a list of
 * points in the original OSM direction) and from reference points of the beach.
 * Only segments whose midpoint is within `radiusM` of some point are used.
 * Segments longer than `maxSegmentM` are discarded: when the geometry is clipped by a box
 * (Overpass `out geom(bbox)`), the link between where the line exits and re-enters becomes a false segment.
 */
export function facingFromCoast(
  ways: readonly (readonly LatLon[])[],
  anchors: readonly LatLon[],
  radiusM: number,
  maxSegmentM = 400,
): Facing | null {
  if (anchors.length === 0) return null;
  const origin = anchors[0] as LatLon;
  let sx = 0;
  let sy = 0;
  let total = 0;
  let count = 0;
  for (const way of ways) {
    for (let i = 0; i + 1 < way.length; i++) {
      const a = toLocal(origin, way[i] as LatLon);
      const b = toLocal(origin, way[i + 1] as LatLon);
      const mid: LatLon = [
        ((way[i] as LatLon)[0] + (way[i + 1] as LatLon)[0]) / 2,
        ((way[i] as LatLon)[1] + (way[i + 1] as LatLon)[1]) / 2,
      ];
      if (!anchors.some((p) => distanceM(p, mid) <= radiusM)) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      if (len === 0 || len > maxSegmentM) continue;
      // rotated 90° clockwise: (dx, dy) → (dy, -dx)
      sx += dy;
      sy += -dx;
      total += len;
      count++;
    }
  }
  if (count === 0 || total === 0) return null;
  return {
    deg: Math.round(bearingDeg(sx, sy)) % 360,
    concentration: Math.round((Math.hypot(sx, sy) / total) * 100) / 100,
    segments: count,
  };
}

/** Simple center point (mean) of a set of coordinates. */
export function centroid(points: readonly LatLon[]): LatLon {
  const n = points.length;
  const lat = points.reduce((s, p) => s + p[0], 0) / n;
  const lon = points.reduce((s, p) => s + p[1], 0) / n;
  return [Math.round(lat * 1e5) / 1e5, Math.round(lon * 1e5) / 1e5];
}
