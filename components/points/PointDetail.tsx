import { useTranslations } from "next-intl";
import { summarizeCriterion } from "@/lib/domain/water";
import { AnalysisTimeline } from "./AnalysisTimeline";
import { formatEcoli, useStatusNames } from "./format";
import type { PointView } from "./types";

/** Latest analyses of a point and, on demand, the criterion and the table with the values. */
export function PointDetail({ point, date }: { point: PointView; date: (iso: string) => string }) {
  const t = useTranslations("Water");
  const ex = useTranslations("Explain.water");
  const statusName = useStatusNames();
  const analyses = point.analyses;
  if (analyses === null) return <p className="text-[15px] text-coral-700">{t("unavailable")}</p>;
  if (analyses.length === 0) return <p className="text-[15px]">{t("noAnalyses")}</p>;
  const crit = summarizeCriterion(analyses);
  const rainName = {
    none: t("rainNone"),
    light: t("rainLight"),
    moderate: t("rainModerate"),
    heavy: t("rainHeavy"),
    unknown: t("rainUnknown"),
  } as const;
  return (
    <>
      <div className="flex flex-col gap-2.5">
        <h4 className="text-[15px] font-semibold text-[#3d5566]">{t("timelineTitle")}</h4>
        <AnalysisTimeline analyses={analyses} />
        <p className="text-[15px] font-semibold text-[#0b4f77]">
          {t("criterionCount", { under: crit.underLimit, considered: crit.considered })}
        </p>
      </div>
      <details className="rounded-2xl bg-sand-50 text-[15px]">
        <summary className="flex min-h-11 cursor-pointer items-center px-3.5 font-bold text-ocean-600">
          {t("whyButton")}
        </summary>
        <div className="flex flex-col gap-2.5 px-3.5 pb-3.5">
          <p>{ex("criterion")}</p>
          <p>{ex("history")}</p>
          <table className="w-full border-collapse text-sm num">
            <caption className="pb-1 text-left font-bold">
              {point.name} · {t("timelineTitle")}
            </caption>
            <thead>
              <tr className="text-slate-500">
                <th scope="col" className="py-1 text-left font-medium">
                  {t("colDate")}
                </th>
                <th scope="col" className="text-right font-medium">
                  {t("colEcoli")}
                </th>
                <th scope="col" className="text-right font-medium">
                  {t("colRain")}
                </th>
                <th scope="col" className="text-right font-medium">
                  {t("colStatus")}
                </th>
              </tr>
            </thead>
            <tbody>
              {analyses.map((a) => (
                <tr key={a.date} className="border-t border-sand-200">
                  <th scope="row" className="py-1.5 text-left font-medium">
                    {date(a.date)}
                  </th>
                  <td className="text-right">{formatEcoli(a)}</td>
                  <td className="text-right">{rainName[a.rain]}</td>
                  <td className="text-right font-semibold">{statusName[a.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[13px] text-slate-500">{t("location", { text: point.locationText })}</p>
        </div>
      </details>
    </>
  );
}
