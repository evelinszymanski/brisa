import { useTranslations } from "next-intl";
import type { PointView } from "./types";

/** Short explanations that apply to a point: suspended sampling, undetermined status or an old analysis. */
export function PointNotices({ point, date }: { point: PointView; date: (iso: string) => string }) {
  const ex = useTranslations("Explain.water");
  return (
    <>
      {point.status === "suspended" ? <p className="text-[15px]">{ex("suspended")}</p> : null}
      {point.status === "undetermined" ? <p className="text-[15px]">{ex("undetermined")}</p> : null}
      {point.stale && point.lastSample ? (
        <p className="text-[15px]">{ex("stale", { date: date(point.lastSample) })}</p>
      ) : null}
    </>
  );
}
