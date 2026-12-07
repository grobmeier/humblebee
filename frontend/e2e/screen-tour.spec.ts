import { expect, test } from "@playwright/test";
import { installHumbleBeeMock } from "./humblebeeMock";
import { reportDefinitions } from "../src/reports/reportTypes";

test("captures the workspace screen tour", async ({ page }, testInfo) => {
  test.skip(process.env.HUMBLEBEE_SCREENSHOTS !== "1", "Set HUMBLEBEE_SCREENSHOTS=1 to capture the screen tour.");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.clock.setFixedTime(new Date(2026, 8, 20, 10));
  await installHumbleBeeMock(page, { populatedReports: true });

  async function capture(name: string) {
    // Show the resting state. Keyboard focus is checked in workspace-shell.spec.ts.
    await page.locator("#workspace-heading:focus").evaluateAll((headings) => {
      for (const heading of headings) if (heading instanceof HTMLElement) heading.blur();
    });
    await page.screenshot({
      path: testInfo.outputPath(`${name}.png`), animations: "disabled", fullPage: true
    });
  }
  for (const [view, heading] of [["dashboard", "Arbeitsplatz"], ["projects", "Projekte"], ["settings", "Einstellungen"]]) {
    await page.goto(`/#${view}`);
    await expect(page.getByRole("heading", { name: heading, exact: true, level: 1 })).toBeVisible();
    if (view === "dashboard") await expect(page.getByRole("button", { name: /08:00 - 09:00/ })).toBeVisible();
    if (view === "projects") await expect(page.getByText("Monthly reconciliation", { exact: true })).toBeVisible();
    await capture(view);
  }

  for (const report of reportDefinitions) {
    await page.goto(`/#reports/${report.slug}`);
    if (report.requiresExplicitProject) {
      await page.locator(".report-filter-controls select").first().selectOption("1");
    }
    await expect(page.getByRole("table").first()).toBeVisible();
    await capture(report.slug);
  }

  await page.goto("/#dashboard");
  await page.getByRole("button", { name: "Zeit erfassen" }).click();
  await expect(page.locator(".modal-form")).toBeVisible();
  await capture("time-entry");

  for (const [name, action] of [
    ["database", "Datenbank wechseln"],
    ["import", "Time & Bill importieren"],
    ["news", "Neuigkeiten öffnen"]
  ]) {
    await page.goto("/#settings");
    await page.reload();
    await page.getByRole("button", { name: action, exact: true }).click();
    if (name === "news") {
      await expect(page.getByRole("link", { name: "HumbleBee update" })).toBeVisible();
    } else {
      await expect(page.locator(".modal-form")).toBeVisible();
    }
    await capture(name);
  }
});
