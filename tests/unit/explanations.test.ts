import { describe, expect, it } from "vitest";
import pt from "@/messages/pt.json";
import en from "@/messages/en.json";
import es from "@/messages/es.json";
import { REFERENCES, isReferenceId, parseSourceList } from "@/lib/references";

const SUFFIX = "_source";

function leaves(obj: object, prefix = ""): [string, string][] {
  return Object.entries(obj).flatMap(([k, v]): [string, string][] =>
    v && typeof v === "object" ? leaves(v, `${prefix}${k}.`) : [[`${prefix}${k}`, String(v)]],
  );
}

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort();

describe.each([
  ["pt", pt],
  ["en", en],
  ["es", es],
])("explicações (%s)", (_locale, messages) => {
  const entries = new Map(leaves(messages.Explain));
  const texts = [...entries.keys()].filter((k) => !k.endsWith(SUFFIX));

  it("there are explanations", () => {
    expect(texts.length).toBeGreaterThan(0);
  });

  it.each(texts)("%s tem fonte verificada", (key) => {
    const source = entries.get(`${key}${SUFFIX}`);
    expect(source, `falta ${key}${SUFFIX}`).toBeDefined();
    const ids = parseSourceList(source ?? "");
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(isReferenceId(id), `fonte desconhecida: ${id}`).toBe(true);
      if (isReferenceId(id)) {
        expect(REFERENCES[id].status, `fonte pendente: ${id}`).toBe("verified");
      }
    }
  });

  it("every *_source key matches a text", () => {
    for (const key of entries.keys()) {
      if (key.endsWith(SUFFIX)) expect(entries.has(key.slice(0, -SUFFIX.length))).toBe(true);
    }
  });
});

describe("explanations across languages", () => {
  it("the placeholders ({date}, {mm}…) are the same in PT, EN and ES", () => {
    const base = new Map(leaves(pt.Explain));
    for (const other of [en, es]) {
      for (const [key, text] of leaves(other.Explain)) {
        expect(placeholders(text), key).toEqual(placeholders(base.get(key) ?? ""));
      }
    }
  });
});

describe("references", () => {
  it("every verified reference has a URL", () => {
    for (const ref of Object.values(REFERENCES)) {
      if (ref.status === "verified") expect(ref.url, ref.id).not.toBe("");
    }
  });
});
