import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const axe = (page: Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();

const LOCALES = [
  {
    locale: "pt",
    beach: "/pt/praias/joaquina",
    lagoon: "/pt/lagoas/lagoa-da-conceicao",
    list: "/pt/praias",
    howTo: "/pt/como-ler-os-dados",
    about: "/pt/sobre",
  },
  {
    locale: "en",
    beach: "/en/beaches/joaquina",
    lagoon: "/en/lagoons/lagoa-da-conceicao",
    list: "/en/beaches",
    howTo: "/en/how-to-read-the-data",
    about: "/en/about",
  },
  {
    locale: "es",
    beach: "/es/playas/joaquina",
    lagoon: "/es/lagunas/lagoa-da-conceicao",
    list: "/es/playas",
    howTo: "/es/como-leer-los-datos",
    about: "/es/acerca-de",
  },
] as const;

for (const l of LOCALES) {
  test.describe(l.locale, () => {
    test("beach page: data, source, Open-Meteo credit and accessibility", async ({ page }) => {
      const res = await page.goto(l.beach);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Praia da Joaquina");
      await expect(
        page.getByRole("link", { name: "Weather data by Open-Meteo.com" }).first(),
      ).toHaveAttribute("href", "https://open-meteo.com/");
      // "Entenda o critério" (see the criterion) opens and shows the table of analyses
      await page.locator("details > summary").first().click();
      await expect(page.locator("details[open] table").first()).toBeVisible();
      expect((await axe(page)).violations).toEqual([]);
    });

    test("lagoon page: per-point summary, no waves", async ({ page }) => {
      const res = await page.goto(l.lagoon);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lagoa da Conceição");
      await expect(page.getByRole("heading", { level: 2 }).first()).toContainText(/\d+\D+\d+/);
      expect((await axe(page)).violations).toEqual([]);
    });

    test("beach list, How to read the data and About have no violations", async ({ page }) => {
      for (const url of [l.list, l.howTo, l.about]) {
        const res = await page.goto(url);
        expect(res?.status(), url).toBe(200);
        expect((await axe(page)).violations, url).toEqual([]);
      }
    });
  });
}

// With Cache Components, if the stream has already started the status stays 200, but Next injects noindex
// and shows the 404 page (documented in file-conventions/not-found). We accept both cases.
async function expectNotFound(page: import("@playwright/test").Page, url: string) {
  const res = await page.goto(url);
  expect([200, 404]).toContain(res?.status());
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Essa praia não está no mapa");
  expect(await page.locator('meta[name="robots"][content="noindex"]').count()).toBeGreaterThan(0);
}

test("a nonexistent beach shows the 404 and is not indexed", async ({ page }) => {
  await expectNotFound(page, "/pt/praias/nao-existe");
});

test("a lagoon does not open on the beaches route", async ({ page }) => {
  await expectNotFound(page, "/pt/praias/lagoa-da-conceicao");
});
