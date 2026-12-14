import { useTranslations } from "next-intl";
import { useDateFormats, useStatusNames } from "./format";
import { PointDetail } from "./PointDetail";
import { PointNotices } from "./PointNotices";
import { StatusIcon } from "./StatusIcon";
import { isUnclassified, type PointView } from "./types";

/** The points grouped by status (suitable, unsuitable, unclassified), each one expandable. */
export function PointList({
  points,
  openCode,
  onToggle,
}: {
  points: PointView[];
  openCode: string | null;
  onToggle: (code: string) => void;
}) {
  const p = useTranslations("Place");
  const groups = [
    { key: "groupGood", list: points.filter((x) => x.status === "good"), status: "good" as const },
    { key: "groupPoor", list: points.filter((x) => x.status === "poor"), status: "poor" as const },
    { key: "groupNone", list: points.filter(isUnclassified), status: "suspended" as const },
  ] as const;

  return (
    <div className="flex flex-col gap-3">
      <h3 className="sr-only">{p("pointsTitle")}</h3>
      {groups
        .filter((g) => g.list.length > 0)
        .map((g) => (
          <section key={g.key} className="flex flex-col gap-2">
            <h4 className="flex items-center gap-2.5 font-display text-lg font-extrabold">
              <StatusIcon status={g.status} size={26} />
              {p(g.key)} ({g.list.length})
            </h4>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {g.list.map((point) => (
                <PointRow
                  key={point.code}
                  point={point}
                  isOpen={openCode === point.code}
                  onToggle={() => onToggle(point.code)}
                />
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}

function PointRow({ point, isOpen, onToggle }: { point: PointView; isOpen: boolean; onToggle: () => void }) {
  const t = useTranslations("Water");
  const statusName = useStatusNames();
  const { longDate } = useDateFormats();
  return (
    <li
      id={`pt-${point.code}`}
      className={`overflow-hidden rounded-[18px] border bg-white ${isOpen ? "border-ocean-900 ring-1 ring-ocean-900" : "border-sand-200"}`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={`pt-${point.code}-detalhe`}
        onClick={onToggle}
        className="flex min-h-14 w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-3.5 py-2.5 text-left text-[16px] text-ocean-900"
      >
        <StatusIcon status={point.status} size={28} />
        <span className="min-w-0 flex-1">
          <span className={`block ${isOpen ? "font-extrabold" : "font-semibold"}`}>
            {point.short ?? point.name}
          </span>
          <span className="line-clamp-1 block text-sm text-[#3d5566]">
            {point.short ? point.name : point.locationText}
          </span>
          {point.stale ? (
            <span className="mt-0.5 inline-block rounded-full bg-mixed-bg px-2 py-0.5 text-[12px] font-semibold text-mixed-fg">
              {t("stale")}
            </span>
          ) : null}
        </span>
        <span
          aria-hidden="true"
          className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-sand-50"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          >
            <path d={isOpen ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
          </svg>
        </span>
      </button>
      {isOpen ? (
        <div
          id={`pt-${point.code}-detalhe`}
          className="mx-3.5 flex flex-col gap-3 border-t border-sand-200 pt-3 pb-3.5"
        >
          <p className="text-[15px] font-semibold">
            {statusName[point.status]}
            {point.lastSample ? ` · ${t("asOf", { date: longDate(point.lastSample) })}` : null}
          </p>
          <PointNotices point={point} date={longDate} />
          <PointDetail point={point} date={longDate} />
        </div>
      ) : null}
    </li>
  );
}
