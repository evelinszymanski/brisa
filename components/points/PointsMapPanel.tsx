import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useDateFormats, useStatusNames } from "./format";
import { PointsMapLoader } from "./PointsMapLoader";
import { StatusIcon } from "./StatusIcon";
import type { PointView } from "./types";

/** Map of the lagoon's points and a card with the selected one. */
export function PointsMapPanel({
  points,
  outlineName,
  selected,
  onSelect,
  onOpenAnalyses,
}: {
  points: PointView[];
  outlineName: string;
  selected: string | null;
  onSelect: (code: string) => void;
  onOpenAnalyses: (code: string) => void;
}) {
  const p = useTranslations("Place");
  const statusName = useStatusNames();
  const { shortDate } = useDateFormats();
  const mapPoints = useMemo(
    () =>
      points.map((x) => ({
        code: x.code,
        lat: x.lat,
        lon: x.lon,
        status: x.status,
        label: `${x.short ?? x.name}: ${statusName[x.status]}`,
      })),
    // statusName is rebuilt on every render from the (fixed) page language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [points],
  );
  const picked = points.find((x) => x.code === selected) ?? null;

  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-display text-xl font-extrabold">{p("mapTitle")}</h3>
      <PointsMapLoader
        outlineName={outlineName}
        selected={selected ?? ""}
        onSelect={onSelect}
        points={mapPoints}
      />
      <div
        aria-live="polite"
        className="flex min-h-[60px] items-center justify-between gap-3 rounded-2xl bg-white px-3.5 py-2.5"
      >
        {picked ? (
          <>
            <div className="flex min-w-0 items-center gap-3">
              <StatusIcon status={picked.status} size={32} />
              <div className="min-w-0">
                <div className="truncate font-bold">{picked.short ?? picked.name}</div>
                <div className="text-sm text-[#3d5566]">
                  {statusName[picked.status]}
                  {picked.lastSample ? ` · ${shortDate(picked.lastSample)}` : null}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenAnalyses(picked.code)}
              className="min-h-11 flex-none cursor-pointer rounded-full bg-ocean-900 px-4 font-bold text-white"
            >
              {p("seeAnalyses")}
            </button>
          </>
        ) : (
          <p className="text-sm text-[#3d5566]">{p("mapHint")}</p>
        )}
      </div>
    </div>
  );
}
