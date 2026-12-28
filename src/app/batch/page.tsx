import Link from "next/link";
import { ArrowRight, FileSpreadsheet, Link2 } from "lucide-react";
import "../tools.css";

export const metadata = { title: "Batch" };
export default function BatchPage() {
  return (
    <section className="shell tool-page">
      <div>
        <h1>Batch codes.</h1>
        <p>
          CSV import and bulk export are planned. For now, create one code at a time and save a
          project to reuse its design.
        </p>
        <Link className="button button--primary" href="/generate">
          Create a single code <ArrowRight size={18} />
        </Link>
        <Link className="tool-link" href="/guides#projects">
          How to reuse a design
        </Link>
      </div>
      <figure className="work-sample">
        <div className="sheet">
          <strong>
            <FileSpreadsheet size={21} /> links.csv
          </strong>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Destination</th>
              </tr>
            </thead>
            <tbody>
              {["Menu", "Order", "Hours"].map((item) => (
                <tr key={item}>
                  <td>{item}</td>
                  <td>
                    <Link2 size={14} />
                    example.com/{item.toLowerCase()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <figcaption>Sample spreadsheet</figcaption>
      </figure>
    </section>
  );
}
