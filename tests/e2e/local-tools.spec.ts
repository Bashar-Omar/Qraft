import { expect, test, type Page } from "@playwright/test";
import { unzipSync, strFromU8 } from "fflate";
import { PDFDocument } from "pdf-lib";

async function download(page: Page, name: RegExp) {
  const ready = page.waitForEvent("download");
  await page.getByRole("button", { name }).click();
  const stream = await (await ready).createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}
test("scan an image locally through the fallback and reuse its exact value", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "BarcodeDetector", { value: undefined }),
  );
  await page.goto("/scan");
  const input = page.getByLabel("Scan image");
  await input.setInputFiles({
    name: "invalid.png",
    mimeType: "image/png",
    buffer: Buffer.from("not an image"),
  });
  await expect(page.getByRole("main").getByRole("alert")).toContainText("valid PNG");
  await input.setInputFiles("public/samples/pure-mono.png");
  await expect(
    page
      .getByRole("button", { name: "Open destination" })
      .or(page.getByRole("link", { name: "Open destination" })),
  ).toBeVisible();
  await page.getByRole("button", { name: "Create QR from result" }).click();
  await expect(page.getByLabel("Raw payload")).toHaveValue("https://example.com");
  await expect(page).toHaveURL(/\/scan$/);
});
test("camera starts on request and releases the video track when stopped", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
      value: async () => {
        const canvas = document.createElement("canvas");
        const stream = canvas.captureStream(2);
        const track = stream.getVideoTracks()[0];
        Object.defineProperty(window, "trackState", { get: () => track.readyState });
        canvas.getContext("2d")?.fillRect(0, 0, 100, 100);
        return stream;
      },
    });
  });
  const status = () => page.evaluate(() => Reflect.get(window, "trackState"));
  await page.goto("/scan");
  expect(await status()).toBeUndefined();
  await page.getByRole("button", { name: "Start camera" }).click();
  await expect.poll(status).toBe("live");
  await expect(page.getByText(/Looking for a code/)).toBeVisible();
  await page.getByRole("button", { name: "Stop camera" }).click();
  await expect.poll(status).toBe("ended");
});
test("verify ZIP contents, skipped rows and reporting", async ({ page }) => {
  await page.goto("/batch");
  await page.getByLabel("Choose CSV").setInputFiles({
    name: "list.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("name,url\na,example.com\nb,\nc,example.org"),
  });
  await expect(page.getByText("2 ready · 1 invalid")).toBeVisible();
  const files = unzipSync(await download(page, /Download ZIP/));
  expect(Object.keys(files)).toEqual([
    "codes/001-url.svg",
    "codes/003-url.svg",
    "manifest.json",
    "errors.csv",
  ]);
  expect(strFromU8(files["codes/001-url.svg"])).toContain("<svg");
  const manifest = strFromU8(files["manifest.json"]);
  expect(JSON.parse(manifest).skipped).toBe(1);
  expect(manifest).not.toContain("example.com");
  expect(strFromU8(files["errors.csv"])).toContain("2,");
});
test("export a sheet and a barcode artboard at physical dimensions", async ({ page }) => {
  await page.goto("/generate");
  await page.getByRole("button", { name: "Print & PDF" }).click();
  await page.getByRole("combobox", { name: "Paper" }).selectOption("A4");
  await page.getByRole("spinbutton", { name: "Code width" }).fill("120");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("does not fit");
  await page.getByRole("spinbutton", { name: "Code width" }).fill("36");
  const sheet = await PDFDocument.load(await download(page, /Download PDF/));
  expect(sheet.getPageCount()).toBe(1);
  expect(sheet.getPage(0).getWidth()).toBeCloseTo((210 * 72) / 25.4);
  await page.goto("/generate?mode=barcode");
  await page.getByRole("button", { name: "Print & PDF" }).click();
  await page.getByRole("spinbutton", { name: "Code width" }).fill("100");
  const art = await PDFDocument.load(await download(page, /Download PDF/));
  expect(art.getPage(0).getWidth()).toBeCloseTo((100 * 72) / 25.4);
});
