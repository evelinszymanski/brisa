/** Pieces shared by the condition sections of a place page. */

export const conditionCard = "flex flex-col gap-2 rounded-3xl border border-sand-200 bg-white p-4";
export const conditionHeading = "font-display text-xl leading-tight font-extrabold";

/** "YYYY-MM-DDTHH:mm" → "HH:mm" (or a dash when missing). */
export const hhmm = (iso: string | null) => (iso ? iso.slice(11, 16) : "—");

export const UV_COLOR = {
  low: "bg-uv-low text-ocean-900",
  moderate: "bg-uv-moderate text-ocean-900",
  high: "bg-uv-high text-ocean-900",
  veryHigh: "bg-uv-very-high text-white",
  extreme: "bg-uv-extreme text-white",
} as const;
