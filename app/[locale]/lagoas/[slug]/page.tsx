import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PlacePage } from "@/components/PlacePage";
import { places } from "@/lib/places";

export function generateStaticParams() {
  return places.filter((p) => p.kind === "lagoon").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/lagoas/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const place = places.find((p) => p.slug === slug && p.kind === "lagoon");
  if (!place) return {};
  const t = await getTranslations("Place");
  return {
    alternates: await pageAlternates({ pathname: "/lagoas/[slug]", params: { slug } }),
    title: t("metaTitle", { name: place.name }),
    description: t("metaDescription", { name: place.name }),
  };
}

export default async function LagoonPage({ params }: PageProps<"/[locale]/lagoas/[slug]">) {
  const { slug } = await params;
  if (!places.some((p) => p.slug === slug && p.kind === "lagoon")) notFound();
  return <PlacePage slug={slug} kind="lagoon" />;
}
