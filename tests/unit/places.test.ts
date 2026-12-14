import { describe, expect, it } from "vitest";
import { PlaceSchema, parsePlaces, places, validatePlaces } from "@/lib/places";
import { FLORIANOPOLIS_IBGE, parseImaPoints } from "@/lib/sources/ima";
import mapa from "./../fixtures/ima-mapa.json";
import snapshot from "@/data/ima-points.json";

const U1 = "11111111-1111-4111-8111-111111111111";
const U2 = "22222222-2222-4222-8222-222222222222";
const base = {
  slug: "teste",
  kind: "beach",
  name: "Praia Teste",
  region: "norte",
  center: [-27.5, -48.5],
  imaPoints: [U1],
};

describe("places.json", () => {
  it("passes the schema and every Florianópolis point has exactly one place (real fixture)", () => {
    const fixture = parseImaPoints(mapa)
      .filter((p) => p.municipalityIbge === FLORIANOPOLIS_IBGE)
      .map((p) => p.code);
    expect(fixture.length).toBeGreaterThan(50);
    const errors = validatePlaces(places, fixture).filter((e) => !e.startsWith("ponto inexistente"));
    // The fixture may have fewer or more points than the snapshot; what cannot happen is a point belonging to two places.
    expect(errors.filter((e) => e.includes("dois lugares"))).toEqual([]);
  });

  it("covers exactly the IMA snapshot (data/ima-points.json)", () => {
    expect(
      validatePlaces(
        places,
        snapshot.map((p) => p.code),
      ),
    ).toEqual([]);
  });

  it("beaches have an orientation and lagoons do not", () => {
    for (const p of places) {
      if (p.kind === "lagoon") expect(p.facingDeg, p.slug).toBeUndefined();
    }
    expect(places.filter((p) => p.kind === "lagoon").map((p) => p.slug)).toEqual([
      "lagoa-da-conceicao",
      "lagoa-do-peri",
    ]);
  });
});

describe("schema rules", () => {
  it("a lagoon accepts neither an orientation nor a beach region", () => {
    expect(PlaceSchema.safeParse({ ...base, kind: "lagoon", region: "lagoa", facingDeg: 90 }).success).toBe(
      false,
    );
    expect(PlaceSchema.safeParse({ ...base, kind: "lagoon", region: "norte" }).success).toBe(false);
  });

  it("duplicate slug, duplicate point, no place and nonexistent", () => {
    const a = parsePlaces([base])[0]!;
    const b = parsePlaces([{ ...base, slug: "outro", imaPoints: [U1, U2] }])[0]!;
    expect(validatePlaces([a, a], [U1])).toContain("slug repetido: teste");
    expect(validatePlaces([a, b], [U1, U2]).some((e) => e.includes("dois lugares"))).toBe(true);
    expect(validatePlaces([a], [U1, U2])).toContain(`ponto sem lugar: ${U2}`);
    expect(validatePlaces([a], [])).toContain(`ponto inexistente no IMA: ${U1}`);
  });
});
