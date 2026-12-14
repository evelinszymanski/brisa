import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("/ redirects to the browser language", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "es-AR" });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await ctx.close();
});

test("home in PT has a title and no accessibility violations", async ({ page }) => {
  await page.goto("/pt");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Como estão as praias de Floripa hoje?");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("switching language keeps the page and changes lang", async ({ page }) => {
  await page.goto("/pt");
  await page.getByRole("button", { name: /^EN/ }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("How are Floripa's beaches today?");
  await expect(page.getByRole("button", { name: /^EN/ })).toHaveAttribute("aria-pressed", "true");
});

test("an unknown translated path shows the 404 in the right language", async ({ page }) => {
  const res = await page.goto("/es/no-existe");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Esta playa no está en el mapa");
});

test("menu links use the translated paths", async ({ page, isMobile }) => {
  test.skip(isMobile, "the desktop link menu is hidden on mobile (see the mobile menu test below)");
  for (const [locale, beaches, howTo] of [
    ["pt", "/pt/praias", "/pt/como-ler-os-dados"],
    ["en", "/en/beaches", "/en/how-to-read-the-data"],
    ["es", "/es/playas", "/es/como-leer-los-datos"],
  ] as const) {
    await page.goto(`/${locale}`);
    const nav = page.getByRole("navigation");
    await expect(nav.getByRole("link").first()).toHaveAttribute("href", beaches);
    await expect(nav.getByRole("link").last()).toHaveAttribute("href", howTo);
  }
});

test("on mobile the menu button opens the links and closes with Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the button only exists on small screens");
  await page.goto("/pt");
  const button = page.getByRole("button", { name: "Abrir menu" });
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await button.click();
  await expect(page.getByRole("button", { name: "Fechar menu" })).toHaveAttribute("aria-expanded", "true");
  const menu = page.locator("#menu-mobile");
  await expect(menu.getByRole("link", { name: "Praias" })).toHaveAttribute("href", "/pt/praias");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Abrir menu" })).toBeVisible();
  await button.click();
  await page.locator("#menu-mobile").getByRole("link", { name: "Lagoas" }).click();
  await expect(page).toHaveURL(/\/pt\/lagoas$/);
});
