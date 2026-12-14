import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PlacePage } from "@/components/PlacePage";
import { places } from "@/lib/places";

export function generateStaticParams() {
  return places.filter((p) => p.kind === "beach").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/praias/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const place = places.find((p) => p.slug === slug && p.kind === "beach");
  if (!place) return {};
  const t = await getTranslations("Place");
  return {
    alternates: await pageAlternates({ pathname: "/praias/[slug]", params: { slug } }),
    title: t("metaTitle", { name: place.name }),
    description: t("metaDescription", { name: place.name }),
  };
}

export default async function BeachPage({ params }: PageProps<"/[locale]/praias/[slug]">) {
  const { slug } = await params;
  if (!places.some((p) => p.slug === slug && p.kind === "beach")) notFound();
  return <PlacePage slug={slug} kind="beach" />;
}
