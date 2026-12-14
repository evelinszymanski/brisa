"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { WaterStatus } from "@/lib/sources/ima";

export type PointsMapProps = {
  /** Lagoon name, same as in the outline at /data/lagoas.geojson. */
  outlineName: string;
  points: { code: string; lat: number; lon: number; status: WaterStatus; label: string }[];
  selected: string;
  onSelect: (code: string) => void;
};

const COLOR: Record<WaterStatus, string> = {
  good: "#0E6A9E",
  poor: "#B5471B",
  suspended: "#5B6670",
  undetermined: "#5B6670",
};
const ICON: Record<WaterStatus, string> = {
  good: "M5 12l5 5 9-10",
  poor: "M6 6l12 12M18 6L6 18",
  suspended: "M6 12h12",
  undetermined: "M6 12h12",
};

maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

/** Map of a lagoon: OpenStreetMap outline and one button per IMA point (icon + color). */
export function PointsMap({ outlineName, points, selected, onSelect }: PointsMapProps) {
  const t = useTranslations("Place");
  const box = useRef<HTMLDivElement>(null);
  const pins = useRef(new Map<string, HTMLButtonElement>());
  const pick = useRef(onSelect);
  useEffect(() => {
    pick.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (!box.current) return;
    const map = new maplibregl.Map({
      container: box.current,
      style: {
        version: 8,
        sources: { lagoas: { type: "geojson", data: `${window.location.origin}/data/lagoas.geojson` } },
        layers: [
          { id: "terra", type: "background", paint: { "background-color": "#f1e9d8" } },
          {
            id: "agua",
            type: "fill",
            source: "lagoas",
            filter: ["==", ["get", "name"], outlineName],
            paint: { "fill-color": "#a7d2e6" },
          },
          {
            id: "margem",
            type: "line",
            source: "lagoas",
            filter: ["==", ["get", "name"], outlineName],
            paint: { "line-color": "#0e6a9e", "line-width": 1.2 },
          },
        ],
      },
      attributionControl: false,
      cooperativeGestures: true,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    const bounds = new maplibregl.LngLatBounds();
    const markers = points.map((p) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "brisa-pt";
      // The point list below does the same thing (choosing the point) and is the path for keyboard and screen readers;
      // neighboring markers overlap on the map, so they are only a visual aid.
      el.tabIndex = -1;
      el.setAttribute("aria-hidden", "true");
      el.style.setProperty("--pin", COLOR[p.status]);
      el.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[p.status]}"/></svg>`;
      el.addEventListener("click", () => pick.current(p.code));
      pins.current.set(p.code, el);
      bounds.extend([p.lon, p.lat]);
      return new maplibregl.Marker({ element: el }).setLngLat([p.lon, p.lat]).addTo(map);
    });
    map.fitBounds(bounds, { padding: 56, maxZoom: 15, animate: false });
    const own = pins.current;
    return () => {
      markers.forEach((m) => m.remove());
      own.clear();
      map.remove();
    };
  }, [points, outlineName]);

  useEffect(() => {
    pins.current.forEach((el, code) => el.toggleAttribute("data-selected", code === selected));
  }, [selected, points]);

  return (
    <div
      ref={box}
      role="region"
      aria-label={t("mapLabel")}
      className="h-[300px] w-full overflow-hidden rounded-[20px] border border-sand-200 sm:h-[360px]"
    />
  );
}
