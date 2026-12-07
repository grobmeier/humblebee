import { expect, test } from "@playwright/test";
import { installHumbleBeeMock, mockState } from "./humblebeeMock";

test("keeps the sidebar on every destination and preserves report history", async ({ page }) => {
  await installHumbleBeeMock(page);
  await page.goto("/#reports/worktime-project-details");

  const nav = page.getByRole("navigation", { name: "Hauptnavigation" });
  const reports = nav.getByRole("link", { name: "Berichte" });
  const projects = nav.getByRole("link", { name: "Projekte" });
  await expect(reports).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "Berichte", exact: true })).toHaveCount(1);
  const reportList = page.getByRole("complementary", { name: "Berichte" });
  const selectedReport = reportList.getByRole("link", { name: "Projektdetails", exact: true });
  await expect(selectedReport).toHaveAttribute("aria-current", "page");
  expect(await reportList.getByRole("link").evaluateAll((links) =>
    links.slice(1).every((link, index) => link.getBoundingClientRect().top === links[index].getBoundingClientRect().bottom)
  )).toBe(true);
  await expect(page.getByRole("button", { name: "Excel exportieren" })).toBeVisible();
  await projects.click();
  await expect(projects).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "Projekte", exact: true })).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Projekte", exact: true, level: 1 })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Projekte", exact: true, level: 1 })).toHaveCSS("outline-style", "none");
  await page.goBack();
  await expect(page).toHaveURL(/#reports\/worktime-project-details$/);
  await expect(reports).toHaveAttribute("aria-current", "page");

  await expect(page.getByText("humblebee-accounting.db", { exact: true })).toHaveCount(0);
  for (const label of ["Time & Bill importieren", "Datenbank wechseln", "Neuigkeiten öffnen"]) {
    await expect(page.getByRole("button", { name: label })).toHaveCount(0);
  }
  const settings = nav.getByRole("link", { name: "Einstellungen" });
  await settings.focus();
  await page.keyboard.press("Enter");
  await expect(settings).toHaveAttribute("aria-current", "page");
  await expect(page.getByText("humblebee-accounting.db", { exact: true })).toBeVisible();
  await expect(page.getByText("/test/humblebee-accounting.db", { exact: true })).toBeVisible();
  await page.goBack();
  await expect(reports).toHaveAttribute("aria-current", "page");
  await page.emulateMedia({ media: "print" });
  await expect(nav).toBeHidden();
  await expect(page.locator(".report-detail-panel .project-detail-header")).toBeVisible();
});

test("keeps narrow navigation keyboard-accessible and puts the running timer before the entries", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await page.clock.setFixedTime(new Date(2026, 8, 20, 10));
  await installHumbleBeeMock(page, { emptyDay: true });
  await page.goto("/");

  const menu = page.getByRole("button", { name: "Menü" });
  const nav = page.getByRole("navigation", { name: "Hauptnavigation", includeHidden: true });
  await expect(nav).toBeHidden();
  await menu.focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Vorherige Woche" })).toBeFocused();
  await menu.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "Arbeitsplatz" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");

  await menu.click();
  await nav.getByRole("link", { name: "Einstellungen" }).click();
  await expect(page.getByRole("heading", { name: "Einstellungen" })).toBeFocused();
  await page.getByRole("button", { name: "Englisch", exact: true }).click();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "Projects" }).click();
  await expect(page.getByRole("heading", { name: "Projects", exact: true, level: 1 })).toBeFocused();
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Settings" })).toBeFocused();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeFocused();
  await expect(page.getByText("Work time (week)")).toBeVisible();

  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByRole("button", { name: "German", exact: true }).click();
  await page.getByRole("button", { name: "Menü" }).click();
  await page.getByRole("link", { name: "Arbeitsplatz" }).click();
  const addTime = page.getByRole("button", { name: "Zeit erfassen" });
  await expect(addTime).toBeInViewport();
  await addTime.click();
  await page.locator(".modal-form").getByRole("button", { name: "Speichern" }).click();
  await expect.poll(async () => (await mockState<{ createdEntries: unknown[] }>(page)).createdEntries.length).toBe(1);

  await page.getByRole("combobox", { name: "Stoppuhr-Aufgabe" }).selectOption("2");
  await page.locator(".stopwatch-create").getByRole("button", { name: "Starten" }).click();
  const stop = page.getByRole("button", { name: "Stoppen" });
  await expect(stop).toHaveCount(1);
  await expect(stop).toBeInViewport();
  expect((await stop.boundingBox())!.y).toBeLessThan((await page.locator(".dashboard-entries").boundingBox())!.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.screenshot({ path: testInfo.outputPath("narrow-dashboard.png") });
  await stop.click();
  await expect(stop).toHaveCount(0);

  await page.setViewportSize({ width: 1100, height: 720 });
  await expect(nav).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("wide-dashboard.png") });
});
