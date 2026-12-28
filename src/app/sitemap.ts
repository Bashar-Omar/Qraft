import type { MetadataRoute } from "next";
import { pages, siteUrl } from "@/lib/metadata";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(pages).map((path) => ({ url: new URL(path, siteUrl).href }));
}
