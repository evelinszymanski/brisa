import { useTranslations } from "next-intl";
import { isUnclassified, type PointView } from "./types";

/** Three tiles with the number of suitable, unsuitable and unclassified points. */
export function PointCounts({ points }: { points: PointView[] }) {
  const p = useTranslations("Place");
  const tiles = [
    {
      key: "good",
      n: points.filter((x) => x.status === "good").length,
      label: p("countGood"),
      color: "text-good-fg",
    },
    {
      key: "poor",
      n: points.filter((x) => x.status === "poor").length,
      label: p("countPoor"),
      color: "text-bad-fg",
    },
    { key: "none", n: points.filter(isUnclassified).length, label: p("countNone"), color: "text-neutral-fg" },
  ];
  return (
    <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 num">
      {tiles.map(({ key, n, label, color }) => (
        <li
          key={key}
          className={`flex flex-col items-center gap-0.5 rounded-2xl bg-white px-2.5 py-3 ${color}`}
        >
          <span className="font-display text-[26px] leading-[1.1] font-extrabold">{n}</span>
          <span className="text-center text-sm font-semibold">{label}</span>
        </li>
      ))}
    </ul>
  );
}
