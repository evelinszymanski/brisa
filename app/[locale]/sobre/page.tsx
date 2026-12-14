import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  return {
    alternates: await pageAlternates({ pathname: "/sobre" }),
    title: t("title"),
    description: t("what"),
  };
}

export default async function AboutPage() {
  const t = await getTranslations("About");
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 pt-4 pb-12">
      <h1 className="font-display text-4xl leading-none font-extrabold sm:text-5xl">{t("title")}</h1>
      <p className="text-[17px]">{t("what")}</p>
      <p>{t("principle")}</p>
      <p>{t("limits")}</p>
      <p>{t("data")}</p>
      <p>{t("noAds")}</p>
      <p>{t("media")}</p>
      <p>{t("independent")}</p>
      <p>
        <Link href="/como-ler-os-dados">{t("howTo")}</Link>
      </p>
    </div>
  );
}
