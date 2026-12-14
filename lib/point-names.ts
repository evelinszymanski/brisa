/**
 * Short names of the lagoon sampling points, taken from IMA's original address (data/ima-points.json).
 * They only shorten IMA's text; the full address stays visible in the point detail.
 */
const SHORT: Record<string, string> = {
  "Ponto 37": "Av. das Rendeiras (Serv. Pedro M. Fernandes)",
  "Ponto 38": "Terminal Lacustre",
  "Ponto 39": "Final da Av. das Rendeiras",
  "Ponto 41": "R. Laurindo J. da Silveira",
  "Ponto 43": "R. Vereador Osni Ortiga",
  "Ponto 61": "Av. das Rendeiras, nº 1480",
  "Ponto 72": "R. Canto da Amizade",
  "Ponto 96": "R. Orlando Carioni",
  "Ponto 97": "Serv. das Cicas",
  "Ponto 74": "SC-406, nº 3512",
  "Ponto 92": "SC-406, nº 3512 (no mar)",
};

/** Short name of the point (e.g. "Ponto 72" → "R. Canto da Amizade") or null if there is none. */
export function shortPointName(imaName: string): string | null {
  return SHORT[imaName] ?? null;
}
