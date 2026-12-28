import { Suspense } from "react";
import { GenerateStudio } from "@/features/generator/components/generate-studio";
import "./studio.css";

export const metadata = { title: "Code studio" };
export default function GeneratePage() {
  return (
    <div className="studio-page">
      <section className="studio-container">
        <Suspense fallback={<p role="status">Opening studio…</p>}>
          <GenerateStudio />
        </Suspense>
      </section>
    </div>
  );
}
