"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Link } from "@/i18n/navigation";
import { useLinkStatus } from "next/link";
import type { WaterLevel } from "@/lib/domain/water";

export type MapPlace = {
  slug: string;
  kind: "beach" | "lagoon";
  name: string;
  lat: number;
  lon: number;
  level: WaterLevel;
};

const COLOR: Record<WaterLevel, string> = {
  good: "#0E6A9E",
  partial: "#8A4A00",
  poor: "#B5471B",
  none: "#46505A",
};
// Own style, no third-party tiles: just the island outline (OpenStreetMap, ODbL) from /data/ilha.geojson.
const styleFor = (origin: string): maplibregl.StyleSpecification => ({
  version: 8,
  sources: { ilha: { type: "geojson", data: `${origin}/data/ilha.geojson` } },
  layers: [
    { id: "mar", type: "background", paint: { "background-color": "#e3f0f7" } },
    { id: "terra", type: "fill", source: "ilha", paint: { "fill-color": "#f6efe2" } },
    { id: "costa", type: "line", source: "ilha", paint: { "line-color": "#0e6a9e", "line-width": 1.5 } },
  ],
});

/**
 * Map with markers that are buttons (keyboard reachable). The equivalent list always sits next to it
 * (page component). Island outline from OpenStreetMap, © OpenStreetMap contributors.
 */
/** Inside the Link: shows "Opening…" while the page loads. */
function OpenLabel() {
  const t = useTranslations("Map");
  const { pending } = useLinkStatus();
  return <span aria-live="polite">{pending ? t("opening") : t("open")}</span>;
}

maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

export function PlacesMap({ places }: { places: MapPlace[] }) {
  const t = useTranslations("Map");
  const w = useTranslations("Water");
  const box = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<MapPlace | null>(null);
  const status = (l: WaterLevel) =>
    l === "good" ? w("good") : l === "poor" ? w("poor") : l === "partial" ? t("partial") : w("none");

  useEffect(() => {
    if (!box.current) return;
    const map = new maplibregl.Map({
      container: box.current,
      style: styleFor(window.location.origin),
      bounds: [
        [-48.58, -27.84],
        [-48.36, -27.39],
      ],
      fitBoundsOptions: { padding: 24 },
      attributionControl: { compact: true },
    });
    const syncLabels = () => box.current?.toggleAttribute("data-labels", map.getZoom() >= 10.6);
    map.on("zoom", syncLabels);
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    const markers = places.map((p) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "brisa-pin";
      el.setAttribute("aria-label", `${p.name}: ${status(p.level)}`);
      el.style.setProperty("--pin", COLOR[p.level]);
      const label = document.createElement("span");
      label.className = "brisa-pin-label";
      label.setAttribute("aria-hidden", "true");
      label.textContent = p.name;
      el.append(label);
      el.addEventListener("click", () => setSelected(p));
      return new maplibregl.Marker({ element: el }).setLngLat([p.lon, p.lat]).addTo(map);
    });
    return () => {
      markers.forEach((m) => m.remove());
      map.remove();
    };
    // `status` only depends on the texts (fixed language on the page)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places]);

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={box}
        role="region"
        aria-label={t("label")}
        className="h-[560px] w-full overflow-hidden rounded-3xl border border-sand-200"
      />
      <div
        aria-live="polite"
        className="flex min-h-14 items-center justify-center rounded-2xl border border-sand-200 bg-white p-3 text-center"
      >
        {selected ? (
          <p>
            <strong>{selected.name}</strong>: {status(selected.level)}{" "}
            <Link
              href={
                selected.kind === "lagoon"
                  ? { pathname: "/lagoas/[slug]", params: { slug: selected.slug } }
                  : { pathname: "/praias/[slug]", params: { slug: selected.slug } }
              }
              className="font-bold"
            >
              <OpenLabel />
            </Link>
          </p>
        ) : (
          <p className="text-slate-500">{t("hint")}</p>
        )}
      </div>
    </div>
  );
}
