import { useTranslations } from "next-intl";
import { useWaterLabel } from "../WaterBadge";
import type { WaterLevel, WaterSummary } from "@/lib/domain/water";
import { useDateFormats } from "./format";

// Block color by status (same as each badge): blue = suitable, amber = partial, coral = unsuitable, gray = no data.
export const VERDICT_STYLE: Record<WaterLevel, { bg: string; icon: string; panel: string; sub: string }> = {
  good: {
    bg: "bg-ocean-600",
    icon: "M5 12l5 5 9-10",
    panel: "border-[#cfe3ef] bg-[#eef6fb]",
    sub: "text-[#0b4f77]",
  },
  partial: {
    bg: "bg-mixed-fg",
    icon: "M12 6v8M12 18v.5",
    panel: "border-[#f3ddb0] bg-[#fff7e8]",
    sub: "text-[#6b3a00]",
  },
  poor: {
    bg: "bg-coral-700",
    icon: "M6 6l12 12M18 6L6 18",
    panel: "border-[#f3cdbb] bg-[#fdf0ea]",
    sub: "text-[#8f3512]",
  },
  none: {
    bg: "bg-neutral-fg",
    icon: "M6 12h12",
    panel: "border-[#dde2e5] bg-[#f1f3f4]",
    sub: "text-[#3a424a]",
  },
};

/** The verdict of the water block: a colored icon, the headline and the date of the analysis. */
export function PointsVerdict({
  water,
  multiplePoints,
}: {
  water: WaterSummary | null;
  multiplePoints: boolean;
}) {
  const t = useTranslations("Water");
  const p = useTranslations("Place");
  const waterLabel = useWaterLabel();
  const { longDate } = useDateFormats();
  const level = water?.level ?? "none";
  const style = VERDICT_STYLE[level];
  const sub =
    level === "partial" && multiplePoints
      ? p("pointsVary")
      : water?.lastSample
        ? t("asOf", { date: longDate(water.lastSample) })
        : null;

  return (
    <div className="flex items-center gap-3.5">
      <span
        aria-hidden="true"
        className={`flex h-[52px] w-[52px] flex-none items-center justify-center rounded-full text-white ${style.bg}`}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={style.icon} />
        </svg>
      </span>
      <div>
        <h2 id="agua" className="font-display text-[26px] leading-[1.05] font-extrabold">
          {water ? waterLabel(water) : t("unavailable")}
        </h2>
        <p className={`text-[15px] ${style.sub}`}>
          {sub}
          {water?.stale ? (
            <span className="ml-2 rounded-full bg-mixed-bg px-2 py-0.5 text-[13px] font-semibold text-mixed-fg">
              {t("stale")}
            </span>
          ) : null}
        </p>
      </div>
    </div>
  );
}
