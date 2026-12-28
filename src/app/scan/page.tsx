import { pageMetadata } from "@/lib/metadata";
import { ScanStudio } from "@/features/scan/scan-studio";
import "../generate/studio.css";
import "../tools.css";
export const metadata = pageMetadata("/scan");
export default function ScanPage() {
  return <ScanStudio />;
}
