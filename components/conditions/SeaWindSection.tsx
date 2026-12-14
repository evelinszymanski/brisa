import type { Conditions } from "@/lib/domain/conditions";
import { WavesCard } from "./WavesCard";
import { WindCard } from "./WindCard";

/** Waves (beaches only) and wind (offshore/onshore/sideshore labels on beaches only), side by side. */
export function SeaWindSection({ c, kind }: { c: Conditions; kind: "beach" | "lagoon" }) {
  return (
    <div className={`grid gap-3 ${kind === "beach" ? "grid-cols-2" : "grid-cols-1"}`}>
      {kind === "beach" ? <WavesCard c={c} /> : null}
      <WindCard c={c} />
    </div>
  );
}
