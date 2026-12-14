import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PlaceList } from "@/components/PlaceList";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Lists");
  return {
    alternates: await pageAlternates({ pathname: "/lagoas" }),
    title: t("lagoonsTitle"),
    description: t("lagoonsIntro"),
  };
}

export default async function Page() {
  const t = await getTranslations("Lists");
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 pt-4 pb-12">
      <h1 className="font-display text-4xl leading-none font-extrabold sm:text-5xl">{t("lagoonsTitle")}</h1>
      <p className="max-w-2xl text-[17px]">{t("lagoonsIntro")}</p>
      <PlaceList kind="lagoon" />
    </div>
  );
}
