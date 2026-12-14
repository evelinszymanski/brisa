"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { canSwim, sortPlaces, type PlaceSnapshot, type SortKey } from "@/lib/domain/list";
import { useFavorites } from "@/lib/favorites";
import { PlaceCard } from "./PlaceCard";

const SORTS: SortKey[] = ["name", "water", "wave", "wind", "waterTemp"];
const base =
  "min-h-11 cursor-pointer rounded-full border px-4 font-semibold border-sand-300 bg-white text-ocean-900";
const chip = `${base} aria-pressed:border-ocean-900 aria-pressed:bg-ocean-900 aria-pressed:text-white`;

/** List with "Swimming" and "Favorites" filters (the criterion is always visible) and sorting. */
export function PlaceExplorer({ items, heading }: { items: PlaceSnapshot[]; heading?: ReactNode }) {
  const t = useTranslations("Explorer");
  const [swimOnly, setSwimOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("name");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const { favorites } = useFavorites();

  const shown = useMemo(() => {
    const bySwim = swimOnly ? items.filter(canSwim) : items;
    const filtered = onlyFavorites ? bySwim.filter((i) => favorites.includes(i.place.slug)) : bySwim;
    return sortPlaces(filtered, sort);
  }, [items, swimOnly, sort, onlyFavorites, favorites]);

  const sortSelect = (
    <label className="flex items-center gap-2 text-[15px]">
      {t("sortLabel")}
      <select
        value={sort}
        onChange={(e) => setSort(e.target.value as SortKey)}
        className="min-h-11 rounded-xl border border-sand-300 bg-white px-3"
      >
        {SORTS.map((s) => (
          <option key={s} value={s}>
            {t(`sort.${s}`)}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {heading}
        {sortSelect}
      </div>
      <div role="group" aria-label={t("filterLabel")} className="flex flex-wrap gap-2">
        <button
          type="button"
          className={chip}
          aria-pressed={!swimOnly && !onlyFavorites}
          onClick={() => {
            setSwimOnly(false);
            setOnlyFavorites(false);
          }}
        >
          {t("all")}
        </button>
        <button
          type="button"
          className={chip}
          aria-pressed={onlyFavorites}
          onClick={() => setOnlyFavorites((v) => !v)}
        >
          {t("favorites")}
        </button>
        <button type="button" className={chip} aria-pressed={swimOnly} onClick={() => setSwimOnly((v) => !v)}>
          {t("swim")}
        </button>
      </div>
      <p aria-live="polite" className="text-sm text-[#3d5566]">
        {swimOnly ? t("criterionSwim") : t("criterionAll")}
      </p>
      {shown.length === 0 && (swimOnly || onlyFavorites) ? (
        <p>{onlyFavorites ? t("noFavorites") : t("empty")}</p>
      ) : null}
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-[18px] p-0">
        {shown.map((s) => (
          <li key={s.place.slug}>
            <PlaceCard item={s} />
          </li>
        ))}
      </ul>
    </div>
  );
}
