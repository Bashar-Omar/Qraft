import type { Metadata } from "next";

export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://qraft-jade.vercel.app");
export const pages = {
  "/": [
    "Qraft — Craft codes that work",
    "Design, scan and print QR codes and barcodes in your browser. Export artwork, save editable projects and generate batches from CSV.",
  ],
  "/generate": [
    "Code studio",
    "Design a QR code or barcode, add a logo, check readability and export SVG, PNG, JPEG, WebP or physical-size PDF artwork.",
  ],
  "/scan": [
    "Scan a QR code or barcode",
    "Read a code using your camera or a local image. Inspect the destination before opening a link or creating a new QR code.",
  ],
  "/batch": [
    "Batch QR codes and barcodes",
    "Map CSV columns to QR codes or barcodes, check invalid rows and download the results locally as a ZIP or PDF.",
  ],
  "/guides": [
    "Studio guides",
    "Learn how to style and test a QR code, print at actual size, scan images and prepare a CSV for batch export.",
  ],
  "/privacy": [
    "Privacy",
    "Understand how Qraft handles camera access, uploaded files, links, browser storage and downloads.",
  ],
} as const;
export function pageMetadata(path: keyof typeof pages): Metadata {
  const [title, description] = pages[path];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Qraft",
      title,
      description,
      url: path,
      images: [
        { url: "/brand/social.jpg", width: 1200, height: 630, alt: "Qraft QR and barcode studio" },
      ],
    },
  };
}
