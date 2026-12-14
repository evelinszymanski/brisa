"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { PlaceSnapshot } from "@/lib/domain/list";
import { useFavorites } from "@/lib/favorites";
import { cardSurface } from "./styles";
import { WaterStatusBadge } from "./WaterBadge";

/** Card for a beach or lagoon in the list. Works on the server and the client. */
export function PlaceCard({ item }: { item: PlaceSnapshot }) {
  const t = useTranslations("Water");
  const r = useTranslations("Region");
  const s = useTranslations("Sea");
  const w = useTranslations("Wind");
  const c = useTranslations("Card");
  const f = useFormatter();
  const { favorites, toggle } = useFavorites();
  const { place, water, waveM, windKmh } = item;
  const href =
    place.kind === "lagoon"
      ? ({ pathname: "/lagoas/[slug]", params: { slug: place.slug } } as const)
      : ({ pathname: "/praias/[slug]", params: { slug: place.slug } } as const);
  const fav = favorites.includes(place.slug);
  const m = (n: number) => f.number(n, { maximumFractionDigits: 1 });

  return (
    <article className={`flex h-full flex-col gap-3 px-[18px] pt-[18px] pb-2.5 ${cardSurface}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-[22px] leading-[1.15] font-extrabold">
            <Link href={href} className="text-ocean-900 no-underline hover:underline">
              {place.name}
            </Link>
          </h3>
          <div className="text-sm text-slate-500">{r(place.region)}</div>
        </div>
        <button
          type="button"
          aria-label={fav ? c("favRemove", { name: place.name }) : c("favAdd", { name: place.name })}
          aria-pressed={fav}
          onClick={() => toggle(place.slug)}
          className="-mt-2 -mr-2 flex h-11 w-11 flex-none cursor-pointer items-center justify-center border-0 bg-transparent"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill={fav ? "#F6B93B" : "none"}
            stroke={fav ? "#0B2A3C" : "#5B6670"}
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" />
          </svg>
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        <WaterStatusBadge water={water} />
        {water.stale ? (
          <span className="w-fit rounded-full bg-mixed-bg px-2 py-0.5 text-[13px] font-semibold text-mixed-fg">
            {t("stale")}
          </span>
        ) : null}
      </div>

      {waveM !== null || windKmh !== null ? (
        <dl className="m-0 flex flex-col gap-2 text-[15px]">
          {waveM !== null ? (
            <div className="flex items-center gap-2.5">
              <dt className="flex">
                <svg width="22" height="14" viewBox="0 0 22 14" role="img" aria-label={s("label")}>
                  <path
                    d="M1 10q2.5-3 5 0t5 0 5 0 5 0"
                    fill="none"
                    stroke="#0E6A9E"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M1 4q2.5-3 5 0t5 0 5 0 5 0"
                    fill="none"
                    stroke="#0E6A9E"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </dt>
              <dd className="m-0 num">{s("title", { m: m(waveM) })}</dd>
            </div>
          ) : null}
          {windKmh !== null ? (
            <div className="flex items-center gap-2.5">
              <dt className="flex">
                <svg
                  width="22"
                  height="16"
                  viewBox="0 0 24 18"
                  fill="none"
                  stroke="#3D5566"
                  strokeWidth="2"
                  strokeLinecap="round"
                  role="img"
                  aria-label={w("label")}
                >
                  <path d="M2 6h13a3 3 0 10-3-3M2 12h17a3 3 0 11-3 3" />
                </svg>
              </dt>
              <dd className="m-0 num">{windKmh <= 5 ? w("calm") : w("title", { kmh: windKmh })}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      <Link href={href} className="mt-auto flex min-h-11 items-center self-start text-[15px] font-bold">
        {place.kind === "lagoon" ? c("seeLagoon") : c("see")}
        <span className="sr-only">: {place.name}</span>
      </Link>
    </article>
  );
}
