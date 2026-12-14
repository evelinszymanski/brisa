"use client";

import dynamic from "next/dynamic";
import type { PointsMapProps } from "./PointsMap";

// MapLibre needs the browser (WebGL): loads on the client only.
const PointsMap = dynamic(() => import("./PointsMap").then((m) => m.PointsMap), {
  ssr: false,
  loading: () => <div className="h-[300px] w-full animate-pulse rounded-[20px] bg-sand-200" />,
});

export function PointsMapLoader(props: PointsMapProps) {
  return <PointsMap {...props} />;
}
