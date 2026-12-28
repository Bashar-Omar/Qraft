import { expect, test } from "@playwright/test";

test("the sculpture works by keyboard and the print guide uses physical units", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const stack = page.getByRole("button", { name: "Stack layers" });
  await stack.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Separate layers" })).toBeFocused();
  await page.keyboard.press("Space");
  await expect(stack).toBeFocused();
  const range = page.getByRole("slider", { name: "Print width in millimeters" });
  await range.press("End");
  await expect(page.locator(".print-scale output")).toHaveText("945 px at 300 DPI");
});
test("picker shortcut and ink selection update the editor", async ({ page, isMobile }) => {
  await page.goto("/generate");
  await expect(page.getByRole("button", { name: "Download SVG" })).toBeEnabled();
  if (isMobile) {
    const all = page.getByRole("button", { name: "Show all content types" });
    await all.click();
    await page.getByRole("button", { name: "Wi-Fi", exact: true }).click();
    await expect(page.getByLabel("Network name (SSID)")).toBeVisible();
    await expect(all).toHaveAttribute("aria-expanded", "false");
    await page.getByRole("button", { name: "URL", exact: true }).click();
    await page.locator(".preview-jump").getByRole("link", { name: "Design" }).click();
  }
  const ink = page.getByRole("button", { name: "Pine ink" });
  await ink.click();
  await expect(ink).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Module color")).toHaveValue("#006149");
  await expect(page.getByRole("button", { name: "Download SVG" })).toBeEnabled();
});
test("drop a CSV on the import surface to preview the first row", async ({ page }) => {
  await page.goto("/batch");
  await expect(page.getByLabel("Choose CSV")).toBeEnabled();
  await page.locator(".import-panel").evaluate((panel) => {
    const data = new DataTransfer();
    data.items.add(new File(["url\nexample.com\n"], "rows.csv", { type: "text/csv" }));
    panel.dispatchEvent(new DragEvent("drop", { bubbles: true, dataTransfer: data }));
  });
  await expect(page.getByText("1 ready · 0 invalid")).toBeVisible();
});
