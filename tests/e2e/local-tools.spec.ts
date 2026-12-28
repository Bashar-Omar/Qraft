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
  await expect(input).toBeEnabled();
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
  await expect(page.getByLabel("Choose CSV")).toBeEnabled();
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

test("batch PDF paginates valid rows in CSV order on Letter paper", async ({ page }) => {
  await page.goto("/batch");
  await expect(page.getByLabel("Choose CSV")).toBeEnabled();
  const csv =
    "name;url\nmissing;\n" +
    Array.from({ length: 16 }, (_, i) => i + ";https://example.com/" + i).join("\n");
  await page
    .getByLabel("Choose CSV")
    .setInputFiles({ name: "labels.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.getByText("16 ready · 1 invalid")).toBeVisible();
  await page.getByRole("combobox", { name: "Export format" }).selectOption("pdf");
  await page.getByRole("combobox", { name: "Paper size" }).selectOption("Letter");
  await expect(page.getByText(/2 pages ·/)).toBeVisible();
  const pdf = await PDFDocument.load(await download(page, /Download PDF/));
  expect(pdf.getPageCount()).toBe(2);
  expect(pdf.getPage(1).getWidth()).toBeCloseTo(612);
});

test("a stopped camera cannot resume after a late permission grant", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
      value: () =>
        new Promise<MediaStream>((resolve) => {
          const stream = document.createElement("canvas").captureStream();
          Object.defineProperty(window, "grantCamera", { value: () => resolve(stream) });
          Object.defineProperty(window, "lateTrack", {
            get: () => stream.getVideoTracks()[0].readyState,
          });
        }),
    });
  });
  await page.goto("/scan");
  await page.getByRole("button", { name: "Start camera" }).click();
  await page.getByRole("button", { name: "Stop camera" }).click();
  await page.evaluate(() => Reflect.get(window, "grantCamera")());
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "lateTrack"))).toBe("ended");
  await expect(page.getByRole("button", { name: "Start camera" })).toBeVisible();
});

test("copies local artwork and keeps a clipboard denial recoverable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          if (!text.includes("<svg")) throw new Error("Expected SVG");
        },
        write: async (items: ClipboardItem[]) => {
          await items[0].getType("image/png");
          throw new DOMException("Denied", "NotAllowedError");
        },
      },
    });
  });
  await page.goto("/generate");
  await page.getByRole("button", { name: "Copy SVG" }).click();
  await expect(page.getByText("SVG markup copied.")).toBeVisible();
  await page.getByRole("button", { name: "Copy PNG" }).click();
  await expect(page.getByText(/Clipboard unavailable/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Download PNG" })).toBeEnabled();
});

test("paste a local QR image without navigating to its destination", async ({ page }) => {
  await page.goto("/scan");
  await expect(page.getByLabel("Scan image")).toBeEnabled();
  await page.evaluate(async () => {
    const png = await (await fetch("/samples/pure-mono.png")).blob();
    const transfer = new DataTransfer();
    transfer.items.add(new File([png], "pasted.png", { type: "image/png" }));
    document.dispatchEvent(new ClipboardEvent("paste", { clipboardData: transfer, bubbles: true }));
  });
  await expect(page.getByRole("link", { name: "Open destination" })).toHaveAttribute(
    "href",
    "https://example.com",
  );
  await expect(page).toHaveURL(/\/scan$/);
});

test.describe("before JavaScript is ready", () => {
  test.use({ javaScriptEnabled: false });
  test("static pages prevent lost camera and upload actions", async ({ page }) => {
    await page.goto("/scan");
    await expect(page.getByLabel("Scan image")).toBeDisabled();
    await expect(page.getByRole("button", { name: "Start camera" })).toBeDisabled();
    await page.goto("/batch");
    await expect(page.getByLabel("Choose CSV")).toBeDisabled();
    await expect(page.getByRole("button", { name: "Try sample data" })).toBeDisabled();
  });
});
