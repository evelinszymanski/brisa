import { z } from "zod";
import raw from "@/data/places.json";

export const REGIONS = ["norte", "leste", "sul", "baia", "lagoa"] as const;

const Slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const Deg = z.number().int().min(0).max(359);

export const PlaceSchema = z
  .object({
    slug: Slug,
    kind: z.enum(["beach", "lagoon"]),
    name: z.string().min(3),
    region: z.enum(REGIONS),
    center: z.tuple([z.number().min(-28.1).max(-27.3), z.number().min(-48.7).max(-48.3)]),
    /** Computed from OSM (scripts/osm-facing.ts). Beaches only. */
    facingDeg: Deg.optional(),
    /** Codes (uuid) of the IMA points. The link is always by code, never by name. */
    imaPoints: z.array(z.string().uuid()).min(1),
  })
  .superRefine((p, ctx) => {
    if (p.kind === "lagoon" && p.facingDeg !== undefined)
      ctx.addIssue({ code: "custom", message: "lagoa não tem orientação (facingDeg)" });
    if (p.kind === "lagoon" && p.region !== "lagoa")
      ctx.addIssue({ code: "custom", message: "lagoa deve ter region 'lagoa'" });
  });

export type Place = z.infer<typeof PlaceSchema>;

/** Cross-record rules: unique slugs and each IMA point in exactly one place. */
export function validatePlaces(places: readonly Place[], knownCodes: readonly string[]): string[] {
  const errors: string[] = [];
  const slugs = new Set<string>();
  const owner = new Map<string, string>();
  for (const p of places) {
    if (slugs.has(p.slug)) errors.push(`slug repetido: ${p.slug}`);
    slugs.add(p.slug);
    for (const code of p.imaPoints) {
      const prev = owner.get(code);
      if (prev) errors.push(`ponto ${code} em dois lugares: ${prev} e ${p.slug}`);
      owner.set(code, p.slug);
    }
  }
  const known = new Set(knownCodes);
  for (const code of knownCodes) if (!owner.has(code)) errors.push(`ponto sem lugar: ${code}`);
  for (const code of owner.keys()) if (!known.has(code)) errors.push(`ponto inexistente no IMA: ${code}`);
  return errors;
}

export function parsePlaces(json: unknown): Place[] {
  return z.array(PlaceSchema).parse(json);
}

export const places: readonly Place[] = parsePlaces(raw);
