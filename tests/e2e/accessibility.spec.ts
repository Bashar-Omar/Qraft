import { expect, test } from "@playwright/test";
import type { AxeResults } from "axe-core";

for (const route of [
  "/",
  "/scan",
  "/batch",
  "/generate",
  "/generate?mode=barcode",
  "/guides",
  "/privacy",
]) {
  test("accessible page structure and contrast on " + route, async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: isMobile ? "dark" : "light" });
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (route === "/batch") {
      await page.getByRole("button", { name: "Try sample data" }).click();
      await expect(page.getByText("2 ready · 0 invalid")).toBeVisible();
    }
    if (route.startsWith("/generate")) {
      await expect(page.getByRole("button", { name: "Print & PDF" })).toBeEnabled();
    }
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const issues = await page.evaluate(async () => {
      await document.fonts.ready;
      const axe = Reflect.get(window, "axe") as typeof import("axe-core");
      const result: AxeResults = await axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      });
      return result.violations.map((rule) => ({
        id: rule.id,
        nodes: rule.nodes.map((n) => n.target),
      }));
    });
    expect(issues).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
  });
}
