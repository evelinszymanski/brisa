/**
 * Sources cited by the site's explanations. Mirrors `docs/FONTES.md`.
 *
 * - `verified`: the page was read and the passage is copied in FONTES.md.
 * - `pending`: only seen in search summaries or blocked; no
 *   explanation may cite it (`explanations.test.ts` enforces this).
 */
export type ReferenceStatus = "verified" | "pending";

export interface Reference {
  id: string;
  publisher: string;
  title: string;
  url: string;
  status: ReferenceStatus;
  /** Access date, ISO. */
  accessed: string;
}

const ACCESSED = "2026-12-13";

const list = [
  // Bathing water
  ["ima-portal", "IMA-SC", "Portal de Balneabilidade", "https://balneabilidade.ima.sc.gov.br/"],
  [
    "ima-informacoes",
    "IMA-SC",
    "Informações sobre balneabilidade",
    "https://www.ima.sc.gov.br/informacoes-balneabilidade/",
  ],
  ["ima-cronograma", "IMA-SC", "Cronogramas e coletas", "https://www.ima.sc.gov.br/cronogramas-e-coletas/"],
  [
    "ima-complementar",
    "IMA-SC",
    "Monitoramento complementar",
    "https://balneabilidade.ima.sc.gov.br/complementar",
  ],
  ["conama-274", "CONAMA", "Resolução nº 274/2000", "https://www.legisweb.com.br/legislacao/?id=97508"],
  [
    "semil-sp",
    "SEMIL-SP",
    "Balneabilidade",
    "https://semil.sp.gov.br/educacaoambiental/prateleira-ambiental/balneabilidade/",
  ],
  [
    "epa-beach",
    "US EPA",
    "What affects human health at the beach",
    "https://www.epa.gov/beaches/what-affects-human-health-beach",
  ],
  // UV
  [
    "inema-cptec",
    "INEMA-BA / CPTEC-INPE",
    "Previsão dos Índices de Radiação Ultravioleta (05–11/01/2026)",
    "https://www.ba.gov.br/inema/sites/site-inema/files/2026-01/Boletim%20de%20Previs%C3%A3o%20de%20IUVs%20%2805-01-2026%29.pdf",
  ],
  [
    "who-uv",
    "OMS / WHO",
    "Radiation: the ultraviolet (UV) index",
    "https://www.who.int/news-room/questions-and-answers/item/radiation-the-ultraviolet-(uv)-index",
  ],
  ["epa-uv", "US EPA", "UV Index Scale", "https://www.epa.gov/sunsafety/uv-index-scale-1"],
  [
    "aemet-uv",
    "AEMET",
    "Radiación ultravioleta: ayuda",
    "https://www.aemet.es/es/eltiempo/prediccion/radiacionuv/ayuda",
  ],
  ["ipma-uv", "IPMA", "Guia UV (2019)", "https://ipma.pt/bin/docs/institucionais/guia-uv-2019.pdf"],
  ["open-meteo-docs", "Open-Meteo", "Weather Forecast API", "https://open-meteo.com/en/docs"],
  // Heat
  ["nws-heat-ama", "NWS Amarillo", "Heat Index", "https://www.weather.gov/ama/heatindex"],
  ["nws-heat-safety", "NWS", "Heat Index", "https://www.weather.gov/safety/heat-index"],
  [
    "rothfusz-1990",
    "NWS (L. P. Rothfusz)",
    'The Heat Index "Equation" (SR 90-23, 1990)',
    "https://www.weather.gov/media/oun/wxsafety/summerwx/heatindex.pdf",
  ],
  // Sea and wind
  [
    "open-meteo-marine",
    "Open-Meteo",
    "Marine Weather API",
    "https://open-meteo.com/en/docs/marine-weather-api",
  ],
  ["open-meteo-terms", "Open-Meteo", "Terms and licence", "https://open-meteo.com/en/terms"],
  [
    "wmo-3700",
    "WMO (via NOAA/NODC)",
    "Code 3700: sea state",
    "https://www.nodc.noaa.gov/OC5/WOD/CODES/s_18_sea_state.html",
  ],
  ["wmo-faq", "WMO", "Marine meteorology FAQ", "https://old.wmo.int/extranet/pages/prog/amp/mmop/faq.html"],
  ["nws-beaufort", "NWS Miami", "Beaufort Wind Scale", "https://www.weather.gov/mfl/beaufort"],
  ["brisa-metodo", "Brisa", "Método: vento em relação à costa", "/como-ler-os-dados"],
  // Sea safety
  ["noaa-rip", "NOAA Ocean Today", "Rip Currents", "https://oceantoday.noaa.gov/ripcurrents/"],
  ["nws-rip", "NWS", "Rip Current Safety", "https://www.weather.gov/safety/ripcurrent"],
  [
    "cbmpr-rip",
    "AEN-PR / Corpo de Bombeiros do Paraná",
    "Bombeiros alertam para prevenção de afogamentos nas correntes de retorno",
    "https://www.parana.pr.gov.br/aen/Noticia/Verao-Maior-bombeiros-alertam-para-prevencao-de-afogamentos-nas-correntes-de-retorno",
  ],
  [
    "cbmsc-nsc",
    "NSC Total / CBMSC",
    "Como identificar as correntes de retorno",
    "https://www.nsctotal.com.br/cotidiano/como-identificar-as-correntes-de-retorno-responsaveis-pela-maioria-dos-afogamentos-em-sc",
  ],
  ["cbmsc-home", "CBMSC", "Corpo de Bombeiros Militar de Santa Catarina", "https://www.cbm.sc.gov.br/"],
  [
    "cbmsc-verao",
    "CBMSC",
    "Estação Verão 2026/2027",
    "https://www.cbm.sc.gov.br/index.php/area-noticias-geral/noticias-institucionais/cbmsc-inicia-estacao-verao-2026-2027",
  ],
  [
    "maldita-rip",
    "Maldita.es / Salvamento Marítimo",
    "Corrientes de retorno",
    "https://maldita.es/malditaciencia/20200811/si-las-corrientes-de-retorno-existen-y-nadar-paralelamente-a-la-costa-es-lo-mas-efectivo-para-salir-de-ellas/",
  ],
] as const satisfies readonly (readonly [string, string, string, string])[];

const pending = [
  [
    "cetesb-24h",
    "CETESB",
    "Apêndice B: Conceitos e Metodologias",
    "https://cetesb.sp.gov.br/praias/wp-content/uploads/sites/31/2024/06/Apendice-B-Conceitos-e-Metodologias.pdf",
  ],
  ["ams-heavy-rain", "AMS", "Glossary of Meteorology: rain", "https://glossary.ametsoc.org/wiki/Rain"],
  [
    "wpc-heat-adjust",
    "NWS/WPC",
    "The Heat Index Equation",
    "https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml",
  ],
  ["beaufort-pt", "Marinha do Brasil", "Escala Beaufort", ""],
  [
    "beaufort-es",
    "AEMET",
    "Escalas de viento y oleaje",
    "https://web2.aemet.es/documentos/es/conocermas/maritima/escalas_de_viento_y_oleaje.pdf",
  ],
  [
    "estado-mar-pt-es",
    "Marinha do Brasil / AEMET",
    "Código 3700 (estado do mar) em PT e ES",
    "https://web2.aemet.es/documentos/es/conocermas/maritima/escalas_de_viento_y_oleaje.pdf",
  ],
  ["es-termos", "RAE / FundéuRAE", "DLE e FundéuRAE", "https://dle.rae.es/"],
] as const satisfies readonly (readonly [string, string, string, string])[];

export type ReferenceId = (typeof list)[number][0] | (typeof pending)[number][0];

export const REFERENCES: Readonly<Record<ReferenceId, Reference>> = Object.fromEntries([
  ...list.map(([id, publisher, title, url]) => [
    id,
    { id, publisher, title, url, status: "verified", accessed: ACCESSED },
  ]),
  ...pending.map(([id, publisher, title, url]) => [
    id,
    { id, publisher, title, url, status: "pending", accessed: ACCESSED },
  ]),
]) as Record<ReferenceId, Reference>;

export function isReferenceId(id: string): id is ReferenceId {
  return Object.hasOwn(REFERENCES, id);
}

/** Reads the value of a `*_source` key ("ima-portal, conama-274"). */
export function parseSourceList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}
