import { useTranslations } from "next-intl";
import type { WaterLevel, WaterSummary } from "@/lib/domain/water";

const BADGE: Record<WaterLevel, { box: string; dot: string; icon: string }> = {
  good: { box: "bg-good-bg text-good-fg", dot: "bg-good-fg", icon: "M5 12l5 5 9-10" },
  partial: { box: "bg-mixed-bg text-mixed-fg", dot: "bg-mixed-fg", icon: "M12 7v6M12 17v.5" },
  poor: { box: "bg-bad-bg text-bad-fg", dot: "bg-bad-fg", icon: "M6 6l12 12M18 6L6 18" },
  none: { box: "bg-[#eceff1] text-neutral-fg", dot: "bg-neutral-fg", icon: "M6 12h12" },
};

/** Round badge with the water status (icon + text, never color alone). */
export function WaterBadge({ level, label }: { level: WaterLevel; label: string }) {
  const b = BADGE[level];
  return (
    <span
      className={`inline-flex items-center gap-2 self-start rounded-full py-1.5 pr-3 pl-2 text-[15px] font-bold ${b.box}`}
    >
      <span className={`flex h-[22px] w-[22px] items-center justify-center rounded-full ${b.dot}`}>
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={b.icon} />
        </svg>
      </span>
      {label}
    </span>
  );
}

type WaterForLabel = Pick<WaterSummary, "level" | "good" | "poor">;

/** Returns the text that describes a place's water status ("Água própria para banho", "3 de 5 pontos…"). */
export function useWaterLabel(): (water: WaterForLabel) => string {
  const t = useTranslations("Water");
  return (water) => {
    switch (water.level) {
      case "good":
        return t("good");
      case "poor":
        return t("poor");
      case "partial":
        return t("partial", { good: water.good, total: water.good + water.poor });
      case "none":
        return t("none");
    }
  };
}

/** The badge for a place's water summary, with the label derived from it. */
export function WaterStatusBadge({ water }: { water: WaterForLabel }) {
  const label = useWaterLabel();
  return <WaterBadge level={water.level} label={label(water)} />;
}
