import type { WaterStatus } from "@/lib/sources/ima";

const STYLE: Record<WaterStatus, string> = {
  good: "bg-ocean-600 text-white",
  poor: "bg-coral-700 text-white",
  suspended: "bg-neutral-fg text-white",
  undetermined: "bg-neutral-fg text-white",
};

/** Round icon for the water status. Decorative: the status text always comes next to it. */
export function StatusIcon({ status, size = 32 }: { status: WaterStatus; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`flex flex-none items-center justify-center rounded-full ${STYLE[status]}`}
    >
      <svg
        width={size / 2}
        height={size / 2}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {status === "good" ? (
          <path d="M5 12l5 5 9-10" />
        ) : status === "poor" ? (
          <path d="M6 6l12 12M18 6L6 18" />
        ) : (
          <path d="M6 12h12" />
        )}
      </svg>
    </span>
  );
}
