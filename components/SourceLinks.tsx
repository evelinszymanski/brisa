import { getTranslations } from "next-intl/server";
import { isReferenceId, parseSourceList, REFERENCES } from "@/lib/references";

/** Lists the sources of a `*_source` key (IDs from docs/FONTES.md) as links. */
export async function SourceLinks({ ids }: { ids: string }) {
  const t = await getTranslations("HowTo");
  const refs = parseSourceList(ids).flatMap((id) => (isReferenceId(id) ? [REFERENCES[id]] : []));
  return (
    <p className="text-[13px] text-slate-500">
      {t("sourcesLabel")}:{" "}
      {refs.map((r, i) => (
        <span key={r.id}>
          {i > 0 ? " · " : ""}
          {r.url.startsWith("/") ? (
            `${r.publisher}: ${r.title}`
          ) : (
            <a href={r.url} rel="noopener">
              {r.publisher}: {r.title}
            </a>
          )}
        </span>
      ))}
    </p>
  );
}
