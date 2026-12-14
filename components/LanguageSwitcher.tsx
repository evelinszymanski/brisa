"use client";

import { useTransition } from "react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** Switches the language keeping the equivalent page (ex.: /pt/praias/joaquina → /es/playas/joaquina). */
export function LanguageSwitcher() {
  const t = useTranslations("Language");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const [isPending, startTransition] = useTransition();

  return (
    <div
      role="group"
      aria-label={t("label")}
      aria-busy={isPending}
      className="flex gap-1 rounded-full bg-white/70 p-1"
    >
      {routing.locales.map((code) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={active}
            onClick={() =>
              startTransition(() => {
                router.replace(
                  // @ts-expect-error -- the current pathname and params always match (next-intl pattern)
                  { pathname, params },
                  { locale: code },
                );
              })
            }
            className={`min-h-10 min-w-11 cursor-pointer rounded-full px-3 text-sm font-bold ${
              active ? "bg-ocean-900 text-white" : "bg-transparent text-ocean-900"
            }`}
          >
            {code.toUpperCase()}
            <span className="sr-only"> · {t(code)}</span>
          </button>
        );
      })}
    </div>
  );
}
