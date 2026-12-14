"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// 500 error page. Shows only what helps: what to do next.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("ServerError");
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start gap-4 px-6 py-16">
      <p className="font-bold text-coral-700">{t("eyebrow")}</p>
      <h1 className="font-display text-4xl font-extrabold sm:text-5xl">{t("title")}</h1>
      <p className="text-[17px]">{t("body")}</p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="min-h-11 rounded-full bg-ocean-600 px-6 font-bold text-white"
        >
          {t("retry")}
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full border border-sand-300 bg-white px-6 font-bold no-underline"
        >
          {t("home")}
        </Link>
      </div>
    </div>
  );
}
