import { useTranslations } from "next-intl";

/** Shown immediately when a place page opens, while the data arrives. */
export default function Loading() {
  const t = useTranslations("Loading");
  return (
    <div
      role="status"
      aria-busy="true"
      className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 pt-6 pb-12"
    >
      <span className="sr-only">{t("text")}</span>
      <div className="h-12 w-2/3 max-w-md animate-pulse rounded-2xl bg-sand-200" />
      <div className="h-8 w-48 animate-pulse rounded-full bg-sand-200" />
      <div className="h-56 animate-pulse rounded-3xl bg-sand-200" />
      <div className="h-40 animate-pulse rounded-3xl bg-sand-200" />
    </div>
  );
}
