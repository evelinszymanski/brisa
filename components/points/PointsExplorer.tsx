"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { WaterSummary } from "@/lib/domain/water";
import { useDateFormats } from "./format";
import { PointCounts } from "./PointCounts";
import { PointDetail } from "./PointDetail";
import { PointList } from "./PointList";
import { PointNotices } from "./PointNotices";
import { PointsMapPanel } from "./PointsMapPanel";
import { PointsVerdict, VERDICT_STYLE } from "./PointsVerdict";
import type { PointView } from "./types";

export type { PointView } from "./types";

/** Water block: verdict, counts, map (lagoons), list by status and the detail of one point. */
export function PointsExplorer({
  points,
  water,
  outlineName,
  rainText,
}: {
  points: PointView[];
  water: WaterSummary | null;
  outlineName: string | null;
  rainText: string | null;
}) {
  const t = useTranslations("Water");
  const { longDate } = useDateFormats();
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const multiplePoints = points.length > 1;
  const single = !multiplePoints ? points[0] : undefined;

  const toggleRow = (code: string) => {
    setSelected(code);
    setOpen((current) => (current === code ? null : code));
  };

  // From the map card: opens the point's row in the list and scrolls to it.
  const openRow = (code: string) => {
    setSelected(code);
    setOpen(code);
    requestAnimationFrame(() =>
      document.getElementById(`pt-${code}`)?.scrollIntoView({
        block: "center",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      }),
    );
  };

  return (
    <section
      aria-labelledby="agua"
      className={`flex flex-col gap-4 rounded-3xl border p-5 ${VERDICT_STYLE[water?.level ?? "none"].panel}`}
    >
      <PointsVerdict water={water} multiplePoints={multiplePoints} />

      {multiplePoints ? <PointCounts points={points} /> : null}

      {multiplePoints && outlineName ? (
        <PointsMapPanel
          points={points}
          outlineName={outlineName}
          selected={selected}
          onSelect={setSelected}
          onOpenAnalyses={openRow}
        />
      ) : null}

      {single ? (
        <div className="flex flex-col gap-3 rounded-[18px] bg-white p-3.5">
          <PointNotices point={single} date={longDate} />
          <PointDetail point={single} date={longDate} />
        </div>
      ) : null}

      {multiplePoints ? <PointList points={points} openCode={open} onToggle={toggleRow} /> : null}

      {rainText ? <p className="text-[15px] num">{rainText}</p> : null}
      <p className="text-[13px] text-slate-500">{t("source")}</p>
    </section>
  );
}
