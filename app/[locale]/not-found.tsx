import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <div className="mx-auto flex max-w-[720px] flex-col items-center gap-3.5 px-6 py-16 text-center">
      <p className="text-[15px] font-bold tracking-[.06em] text-slate-500 uppercase">{t("eyebrow")}</p>
      <h1 className="font-display text-[38px] leading-[1.04] font-extrabold md:text-[56px]">{t("title")}</h1>
      <p className="max-w-[560px] text-[19px] text-[#1e3a4c]">{t("body")}</p>
      <Link
        href="/"
        className="mt-2.5 inline-flex min-h-12 items-center rounded-full bg-ocean-900 px-6 font-semibold text-white no-underline hover:text-white"
      >
        {t("home")}
      </Link>
    </div>
  );
}
