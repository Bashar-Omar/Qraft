import { expect, test } from "@playwright/test";

test("the published project and its PNG share a destination", async ({ page }) => {
  const destination = "https://qraft-jade.vercel.app/";
  await page.goto("/generate");
  await expect(page.getByRole("button", { name: "Download SVG" })).toBeEnabled();
  await page.getByLabel("Open Qraft project").setInputFiles("examples/studio.qraft.json");
  await expect(page.getByLabel("Destination", { exact: true })).toHaveValue(destination);
  await expect(page.getByRole("button", { name: "Soft Mint" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.goto("/scan");
  const image = page.getByLabel("Scan image");
  await expect(image).toBeEnabled();
  await image.setInputFiles("examples/studio.png");
  await expect(page.getByRole("link", { name: "Open destination" })).toHaveAttribute(
    "href",
    destination,
  );
});

test("the sample CSV imports with the default mapping", async ({ page }) => {
  await page.goto("/batch");
  const csv = page.getByLabel("Choose CSV");
  await expect(csv).toBeEnabled();
  await csv.setInputFiles("examples/labels.csv");
  await expect(page.getByText("4 ready · 0 invalid")).toBeVisible();
  await expect(page.getByRole("button", { name: "Download ZIP (4)" })).toBeEnabled();
});
