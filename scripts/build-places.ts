/**
 * Generates data/places.json from the IMA snapshot (data/ima-points.json) and the curation below.
 * Preserves the computed facingDeg field (scripts/osm-facing.ts).
 * Usage: pnpm inventory && pnpm build-places
 */
import { readFile, writeFile } from "node:fs/promises";
import { centroid, type LatLon } from "../lib/geo";
import type { SamplingPoint } from "../lib/sources/ima";

type Region = "norte" | "leste" | "sul" | "baia" | "lagoa";
type Group = {
  slug: string;
  kind: "beach" | "lagoon";
  name: string;
  region: Region;
  /** IMA BALNEARIO names (with normalized whitespace). */
  balnearios: string[];
};

/** Region is geographic (derived from the coordinates) and needs no source. */
const GROUPS: Group[] = [
  // North
  { slug: "brava", kind: "beach", name: "Praia Brava", region: "norte", balnearios: ["Praia Brava"] },
  {
    slug: "lagoinha-do-norte",
    kind: "beach",
    name: "Praia da Lagoinha do Norte",
    region: "norte",
    balnearios: ["Praia da Lagoinha do Norte"],
  },
  {
    slug: "ponta-das-canas",
    kind: "beach",
    name: "Praia de Ponta das Canas",
    region: "norte",
    balnearios: ["Praia de Ponta das Canas"],
  },
  {
    slug: "cachoeira-do-bom-jesus",
    kind: "beach",
    name: "Praia da Cachoeira do Bom Jesus",
    region: "norte",
    balnearios: ["Praia da Cachoeira do Bom Jesus", "Praia do Cachoeira do Bom Jesus"],
  },
  {
    slug: "canasvieiras",
    kind: "beach",
    name: "Praia de Canasvieiras",
    region: "norte",
    balnearios: ["Praia de Canasvieiras"],
  },
  {
    slug: "canajure",
    kind: "beach",
    name: "Praia de Canajurê",
    region: "norte",
    balnearios: ["Praia de Canajurê"],
  },
  {
    slug: "jurere",
    kind: "beach",
    name: "Praia de Jurerê",
    region: "norte",
    balnearios: ["Praia de Jurerê"],
  },
  {
    slug: "jurere-internacional",
    kind: "beach",
    name: "Praia de Jurerê Internacional",
    region: "norte",
    balnearios: ["Praia de Jurerê Internacional"],
  },
  {
    slug: "daniela",
    kind: "beach",
    name: "Praia da Daniela",
    region: "norte",
    balnearios: ["Praia da Daniela"],
  },
  { slug: "forte", kind: "beach", name: "Praia do Forte", region: "norte", balnearios: ["Praia do Forte"] },
  {
    slug: "ingleses",
    kind: "beach",
    name: "Praia dos Ingleses",
    region: "norte",
    balnearios: ["Praia dos Ingleses"],
  },
  {
    slug: "santinho",
    kind: "beach",
    name: "Praia do Santinho",
    region: "norte",
    balnearios: ["Praia do Santinho"],
  },
  // East
  {
    slug: "mocambique",
    kind: "beach",
    name: "Praia do Moçambique",
    region: "leste",
    balnearios: ["Praia do Moçambique"],
  },
  {
    slug: "barra-da-lagoa",
    kind: "beach",
    name: "Praia da Barra da Lagoa",
    region: "leste",
    balnearios: ["Praia da Barra da Lagoa"],
  },
  { slug: "mole", kind: "beach", name: "Praia Mole", region: "leste", balnearios: ["Praia Mole"] },
  {
    slug: "joaquina",
    kind: "beach",
    name: "Praia da Joaquina",
    region: "leste",
    balnearios: ["Praia da Joaquina"],
  },
  {
    slug: "campeche",
    kind: "beach",
    name: "Praia do Campeche",
    region: "leste",
    balnearios: ["Praia do Campeche"],
  },
  // South
  {
    slug: "morro-das-pedras",
    kind: "beach",
    name: "Praia do Morro das Pedras",
    region: "sul",
    balnearios: ["Praia do Morro das Pedras"],
  },
  {
    slug: "armacao",
    kind: "beach",
    name: "Praia da Armação do Pântano do Sul",
    region: "sul",
    balnearios: ["Praia da Armação do Pântano do Sul"],
  },
  {
    slug: "pantano-do-sul",
    kind: "beach",
    name: "Praia do Pântano do Sul",
    region: "sul",
    balnearios: ["Praia do Pântano do Sul"],
  },
  {
    slug: "solidao",
    kind: "beach",
    name: "Praia da Solidão",
    region: "sul",
    balnearios: ["Praia da Solidão"],
  },
  // Bay
  {
    slug: "santo-antonio-de-lisboa",
    kind: "beach",
    name: "Praia de Santo Antônio de Lisboa",
    region: "baia",
    balnearios: ["Praia de Santo Antônio de Lisboa"],
  },
  {
    slug: "sambaqui",
    kind: "beach",
    name: "Praia do Sambaqui",
    region: "baia",
    balnearios: ["Praia do Sambaqui"],
  },
  { slug: "cacupe", kind: "beach", name: "Praia do Cacupé", region: "baia", balnearios: ["Praia do Cacupé"] },
  {
    slug: "beira-mar-norte",
    kind: "beach",
    name: "Beira-Mar Norte",
    region: "baia",
    balnearios: ["Beira-Mar Norte"],
  },
  {
    slug: "jose-mendes",
    kind: "beach",
    name: "Praia do José Mendes",
    region: "baia",
    balnearios: ["Praia do José Mendes"],
  },
  {
    slug: "saudade",
    kind: "beach",
    name: "Praia da Saudade",
    region: "baia",
    balnearios: ["Praia da Saudade"],
  },
  {
    slug: "matadouro",
    kind: "beach",
    name: "Praia do Matadouro",
    region: "baia",
    balnearios: ["Praia do Matadouro"],
  },
  {
    slug: "balneario",
    kind: "beach",
    name: "Praia do Balneário",
    region: "baia",
    balnearios: ["Praia do Balneário"],
  },
  {
    slug: "jardim-atlantico",
    kind: "beach",
    name: "Praia do Jardim Atlântico",
    region: "baia",
    balnearios: ["Praia do Jardim Atlântico"],
  },
  {
    slug: "palmeiras",
    kind: "beach",
    name: "Praia das Palmeiras",
    region: "baia",
    balnearios: ["Praia das Palmeiras"],
  },
  {
    slug: "bom-abrigo",
    kind: "beach",
    name: "Praia do Bom Abrigo",
    region: "baia",
    balnearios: ["Praia do Bom Abrigo"],
  },
  { slug: "meio", kind: "beach", name: "Praia do Meio", region: "baia", balnearios: ["Praia do Meio"] },
  {
    slug: "itaguacu",
    kind: "beach",
    name: "Praia do Itaguaçu",
    region: "baia",
    balnearios: ["Praia do Itaguaçu"],
  },
  {
    slug: "base-aerea",
    kind: "beach",
    name: "Praia da Base Aérea",
    region: "baia",
    balnearios: ["Praia da Base Aérea"],
  },
  { slug: "tapera", kind: "beach", name: "Praia da Tapera", region: "baia", balnearios: ["Praia da Tapera"] },
  {
    slug: "ribeirao-da-ilha",
    kind: "beach",
    name: "Praia do Ribeirão da Ilha",
    region: "baia",
    balnearios: ["Praia do Ribeirão da Ilha"],
  },
  {
    slug: "caiacangacu",
    kind: "beach",
    name: "Praia da Caiacangaçú",
    region: "baia",
    balnearios: ["Praia da Caiacangaçú"],
  },
  // Lagoons
  {
    slug: "lagoa-da-conceicao",
    kind: "lagoon",
    name: "Lagoa da Conceição",
    region: "lagoa",
    balnearios: ["Lagoa da Conceição"],
  },
  {
    slug: "lagoa-do-peri",
    kind: "lagoon",
    name: "Lagoa do Peri",
    region: "lagoa",
    balnearios: ["Lagoa do Peri"],
  },
];

/**
 * Exceptions by code (8-character prefix). IMA labels Point 92 as
 * "Armação do Pântano do Sul", but the coordinates (-27.7268, -48.5068) and the
 * address (SC-406, no. 3512) are those of Lagoa do Peri. Decision: follow the location.
 */
const OVERRIDES: Record<string, string> = { "3eac57d1": "lagoa-do-peri" };

const norm = (s: string) => s.replace(/\s+/g, " ").trim();

async function main() {
  const points = JSON.parse(await readFile("data/ima-points.json", "utf8")) as SamplingPoint[];
  let previous: Record<string, unknown>[] = [];
  try {
    previous = JSON.parse(await readFile("data/places.json", "utf8"));
  } catch {
    /* first run */
  }
  const prevBySlug = new Map(previous.map((p) => [String(p.slug), p]));

  const byBalneario = new Map<string, string>();
  for (const g of GROUPS) for (const b of g.balnearios) byBalneario.set(norm(b), g.slug);

  const assigned = new Map<string, SamplingPoint[]>();
  const unassigned: SamplingPoint[] = [];
  for (const p of points) {
    const slug = OVERRIDES[p.code.slice(0, 8)] ?? byBalneario.get(norm(p.beachName));
    if (!slug) unassigned.push(p);
    else assigned.set(slug, [...(assigned.get(slug) ?? []), p]);
  }
  if (unassigned.length) {
    console.error("Pontos sem lugar (acrescente em GROUPS):");
    for (const p of unassigned) console.error(`  ${p.code} ${p.beachName} ${p.name}`);
    process.exit(1);
  }

  const out = GROUPS.map((g) => {
    const pts = assigned.get(g.slug) ?? [];
    if (pts.length === 0) throw new Error(`lugar sem pontos: ${g.slug}`);
    const prev = prevBySlug.get(g.slug) ?? {};
    const center = centroid(pts.map((p) => [p.lat, p.lon] as LatLon));
    return {
      slug: g.slug,
      kind: g.kind,
      name: g.name,
      region: g.region,
      center,
      ...(g.kind === "beach" && prev.facingDeg !== undefined ? { facingDeg: prev.facingDeg } : {}),
      imaPoints: pts.map((p) => p.code),
    };
  });

  await writeFile("data/places.json", JSON.stringify(out, null, 2) + "\n");
  console.log(`${out.length} lugares, ${points.length} pontos → data/places.json`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
