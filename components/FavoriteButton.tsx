"use client";

import { useTranslations } from "next-intl";
import { useFavorites } from "@/lib/favorites";

export function FavoriteButton({ slug }: { slug: string }) {
  const t = useTranslations("Favorites");
  const { favorites, toggle } = useFavorites();
  const on = favorites.includes(slug);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => toggle(slug)}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-sand-300 bg-white px-4 font-semibold text-ocean-900"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill={on ? "#F6B93B" : "none"}
        stroke="#0B2A3C"
        strokeWidth="2"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" />
      </svg>
      {on ? t("on") : t("off")}
    </button>
  );
}
