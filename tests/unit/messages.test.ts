import { describe, expect, it } from "vitest";
import pt from "@/messages/pt.json";
import en from "@/messages/en.json";
import es from "@/messages/es.json";

function keys(obj: object, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe("translations", () => {
  it("EN and ES have exactly the same keys as PT", () => {
    expect(keys(en).sort()).toEqual(keys(pt).sort());
    expect(keys(es).sort()).toEqual(keys(pt).sort());
  });

  it("no empty text", () => {
    for (const m of [pt, en, es]) {
      expect(JSON.stringify(m)).not.toMatch(/:\s*""/);
    }
  });

  it("ES: questions and exclamations with opening marks (RAE)", () => {
    const texts = JSON.stringify(es).match(/"[^"]*"/g) ?? [];
    for (const t of texts) {
      if (/\?"$/.test(t)) expect(t).toContain("¿");
      if (/!"$/.test(t)) expect(t).toContain("¡");
    }
  });
});

function strings(obj: object): [string, string][] {
  return Object.entries(obj).flatMap(([k, v]): [string, string][] =>
    v && typeof v === "object" ? strings(v).map(([kk, s]) => [`${k}.${kk}`, s]) : [[k, String(v)]],
  );
}

describe("Spanish style (guide in messages/glossary.md)", () => {
  const es_ = strings(es);

  it("no direct address (tú, vos, usted) and no voseo", () => {
    for (const [k, s] of es_)
      expect(s, k).not.toMatch(/\b(tú|vos|usted|ustedes|tienes|puedes|quieres|podés|querés)\b/i);
  });

  it("months and weekdays in lowercase", () => {
    for (const [k, s] of es_)
      expect(s, k).not.toMatch(
        /\b(\d+ de )?(Enero|Febrero|Marzo|Abril|Mayo|Junio|Julio|Agosto|Septiembre|Octubre|Noviembre|Diciembre|Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo)\b/,
      );
  });

  it("titles in sentence case (not 'Cómo Leer Los Datos')", () => {
    for (const [k, s] of es_)
      expect(s, k).not.toMatch(/\b[A-ZÁÉÍÓÚ][a-záéíóúñ]+ (Leer|Los|Las|De|Del|La|El) [A-ZÁÉÍÓÚ]/);
  });

  it("'análisis' is masculine", () => {
    for (const [k, s] of es_) expect(s, k).not.toMatch(/\b(la|las|una|esta|última|últimas) (análisis)\b/i);
  });

  it("EN: no British spelling in the glossary terms", () => {
    for (const [k, s] of strings(en))
      expect(s, k).not.toMatch(/\b(colour|licence|metre|centre|neighbour)\b/i);
  });
});
