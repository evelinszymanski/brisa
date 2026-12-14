import { getTranslations } from "next-intl/server";
import type { UvInfo } from "@/lib/domain/sun";

/** UV index scale with 5 bands (CPTEC/INPE, AEMET, EPA). Proportional widths: 0–2, 3–5, 6–7, 8–10, 11+. */
const SEGMENTS = [
  { key: "low", span: 3, className: "bg-uv-low" },
  { key: "moderate", span: 3, className: "bg-uv-moderate" },
  { key: "high", span: 2, className: "bg-uv-high" },
  { key: "veryHigh", span: 3, className: "bg-uv-very-high" },
  { key: "extreme", span: 2, className: "bg-uv-extreme" },
] as const;
const TOTAL = 13;

export async function UvScale({ uv }: { uv: UvInfo }) {
  const t = await getTranslations("Sun");
  const left = (Math.min(uv.index, TOTAL - 0.5) + 0.5) / TOTAL;
  return (
    <div role="img" aria-label={`${t("scaleLabel")}: ${t("title", { index: uv.index, band: t(uv.band) })}`}>
      <div
        className="grid h-3 overflow-hidden rounded-full"
        style={{ gridTemplateColumns: SEGMENTS.map((s) => `${s.span}fr`).join(" ") }}
      >
        {SEGMENTS.map((s) => (
          <span key={s.key} className={s.className} />
        ))}
      </div>
      <div className="relative h-[18px]">
        <span
          style={{ left: `${left * 100}%` }}
          className="absolute top-0.5 h-0 w-0 -translate-x-1/2 border-x-8 border-b-10 border-x-transparent border-b-ocean-900"
        />
      </div>
      <div className="flex justify-between text-[13px] text-slate-500 num">
        <span>{t("low")}</span>
        <span className="font-bold text-ocean-900">{uv.index}</span>
        <span>{t("extreme")}</span>
      </div>
    </div>
  );
}
