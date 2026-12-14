import { getTranslations } from "next-intl/server";

const ICON = "none";
const tiles = [
  { key: "tipSunscreen", d: "M9 3h6l1 4-4 2-4-2zM8 7v13h8V7" },
  { key: "tipClothes", d: "M3 16h18M6 16c0-5 2.5-8 6-8s6 3 6 8" },
  { key: "tipShade", d: "M12 3v18M3 11a9 8 0 0118 0z" },
] as const;

/** Protection measures the WHO recommends from UV 3 (and avoiding midday from 8). [who-uv] */
export async function UvAdvice({ avoidMidday }: { avoidMidday: boolean }) {
  const t = await getTranslations("Sun");
  return (
    <div className="flex flex-col gap-2">
      <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 text-center text-sm">
        {tiles.map(({ key, d }) => (
          <li key={key} className="flex flex-col items-center gap-1 rounded-[14px] bg-sand-50 px-1.5 py-2.5">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill={ICON}
              stroke="#0B2A3C"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={d} />
            </svg>
            {key === "tipShade" && avoidMidday ? t("tipAvoid") : t(key)}
          </li>
        ))}
      </ul>
      <p className="text-[13px] text-slate-500">{t("tipSource")}</p>
    </div>
  );
}
