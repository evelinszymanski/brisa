/** Class lists shared by several components (Tailwind picks them up from here). */

/** White rounded card surface. */
export const cardSurface = "rounded-[22px] border border-sand-200 bg-white";

/** Card with a column layout, used for the summary and region cards on the home page. */
export const cardColumn = `flex flex-col gap-3 p-[22px] ${cardSurface}`;

/** Dark pill-shaped link or button. */
export const darkPill =
  "inline-flex min-h-11 items-center rounded-full bg-ocean-900 px-5 font-bold text-white no-underline";

/** Heading of a home page section. */
export const sectionTitle = "font-display text-[28px] font-extrabold";
