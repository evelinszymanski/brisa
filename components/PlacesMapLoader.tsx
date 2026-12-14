"use client";

import dynamic from "next/dynamic";
import type { MapPlace } from "./PlacesMap";

// MapLibre needs the browser (WebGL): loads on the client only.
const PlacesMap = dynamic(() => import("./PlacesMap").then((m) => m.PlacesMap), {
  ssr: false,
  loading: () => <div className="h-[560px] w-full animate-pulse rounded-3xl bg-sand-200" />,
});

export function PlacesMapLoader({ places }: { places: MapPlace[] }) {
  return <PlacesMap places={places} />;
}
