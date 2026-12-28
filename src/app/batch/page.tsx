import { pageMetadata } from "@/lib/metadata";
import { BatchStudio } from "@/features/batch/batch-studio";
import "../tools.css";
export const metadata = pageMetadata("/batch");
export default function BatchPage() {
  return <BatchStudio />;
}
