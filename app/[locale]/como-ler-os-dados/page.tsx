import { pageAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SourceLinks } from "@/components/SourceLinks";

const SECTIONS = [
  { id: "water", keys: ["criterion", "history", "season", "suspended", "undetermined", "complementary"] },
  { id: "rain", keys: ["sampleField"] },
  { id: "uv", keys: ["definition", "scale", "protect", "veryHigh", "water"] },
  { id: "heat", keys: ["index", "sun", "bands", "feelsLike"] },
  { id: "sea", keys: ["model", "waveHeight"] },
  { id: "wind", keys: ["offshore", "onshore", "sideshore", "method"] },
  { id: "rip", keys: ["what", "signs", "calmDays", "ifCaught", "helpOthers", "flags", "lifeguards"] },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("HowTo");
  return {
    alternates: await pageAlternates({ pathname: "/como-ler-os-dados" }),
    title: t("title"),
    description: t("intro"),
  };
}

export default async function HowToPage() {
  const t = await getTranslations("HowTo");
  const ex = await getTranslations("Explain");
  // Dynamic keys: the existence of each one (and of its `_source`) is guaranteed by explanations.test.ts.
  const get = (k: string) => ex(k as never);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 pt-4 pb-12">
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-4xl leading-none font-extrabold sm:text-5xl">{t("title")}</h1>
        <p className="text-[17px]">{t("intro")}</p>
      </div>
      {SECTIONS.map((s) => (
        <section key={s.id} aria-labelledby={s.id} className="flex flex-col gap-4">
          <h2 id={s.id} className="font-display text-2xl font-extrabold">
            {t(s.id)}
          </h2>
          {s.keys.map((k) => (
            <div key={k} className="flex flex-col gap-1">
              <p>{get(`${s.id}.${k}`)}</p>
              <SourceLinks ids={get(`${s.id}.${k}_source`)} />
            </div>
          ))}
        </section>
      ))}
      <p className="font-bold">{t("emergency")}</p>
    </div>
  );
}
