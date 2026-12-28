import { ScanStudio } from "@/features/scan/scan-studio";
import "../generate/studio.css";
import "../tools.css";
export const metadata = { title: "Scan a QR code or barcode" };
export default function ScanPage() {
  return <ScanStudio />;
}
