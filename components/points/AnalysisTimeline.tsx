import { useFormatter, useTranslations } from "next-intl";
import type { Analysis } from "@/lib/sources/ima";
import { StatusIcon } from "./StatusIcon";

/** The latest IMA analyses, from oldest (left) to most recent (right). */
export function AnalysisTimeline({ analyses }: { analyses: readonly Analysis[] }) {
  const t = useTranslations("Water");
  const f = useFormatter();
  const label = {
    good: t("statusGood"),
    poor: t("statusPoor"),
    suspended: t("statusSuspended"),
    undetermined: t("statusUndetermined"),
  } as const;
  const ordered = [...analyses].reverse();
  return (
    <ol
      className="grid list-none gap-0 p-0 num"
      style={{ gridTemplateColumns: `repeat(${Math.max(ordered.length, 1)}, minmax(0, 1fr))` }}
    >
      {ordered.map((a, i) => (
        <li key={a.date} className="relative flex flex-col items-center gap-1.5">
          <span
            aria-hidden="true"
            className="absolute top-[15px] h-0.5 bg-[#cfe3ef]"
            style={{ left: i === 0 ? "50%" : 0, right: i === ordered.length - 1 ? "50%" : 0 }}
          />
          <span className="relative">
            <StatusIcon status={a.status} />
          </span>
          <span className="text-[13px] text-[#3d5566]">
            <span className="sr-only">{label[a.status]}, </span>
            {f.dateTime(new Date(`${a.date}T12:00:00Z`), {
              day: "2-digit",
              month: "2-digit",
              timeZone: "UTC",
            })}
          </span>
        </li>
      ))}
    </ol>
  );
}
