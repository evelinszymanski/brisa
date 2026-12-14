import { getTranslations } from "next-intl/server";
import type { Conditions } from "@/lib/domain/conditions";
import { hhmm } from "./shared";

/** Small blocks: sea water (beaches only), sunrise and sunset. */
export async function StatTiles({ c, kind }: { c: Conditions; kind: "beach" | "lagoon" }) {
  const t = await getTranslations("Sun");
  const s = await getTranslations("Sea");
  const tiles: [string, string][] = [];
  if (kind === "beach" && c.sea?.waterTempC != null)
    tiles.push([s("waterTempLabel"), `${c.sea.waterTempC} °C`]);
  tiles.push([t("sunrise"), hhmm(c.sunrise)], [t("sunset"), hhmm(c.sunset)]);
  return (
    <ul
      className="m-0 grid list-none gap-3 p-0 num"
      style={{ gridTemplateColumns: `repeat(${tiles.length}, minmax(0, 1fr))` }}
    >
      {tiles.map(([label, value]) => (
        <li key={label} className="rounded-[20px] border border-sand-200 bg-white px-3.5 py-3">
          <div className="text-sm text-[#3d5566]">{label}</div>
          <div className="font-display text-2xl font-extrabold">{value}</div>
        </li>
      ))}
    </ul>
  );
}
