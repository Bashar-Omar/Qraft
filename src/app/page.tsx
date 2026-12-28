import { pageMetadata } from "@/lib/metadata";
import { PayloadIcon } from "@/features/generator/components/payload-icon";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowDown,
  ShieldCheck,
  ScanLine,
  SwatchBook,
  Download,
  Barcode,
  Plus,
} from "lucide-react";
import { StyleDemo } from "@/components/brand/style-demo";
import "./home.css";

const features = [
  [ShieldCheck, "Private by design", "Your data stays on this device"],
  [SwatchBook, "Custom styling", "Colors, shapes and logos"],
  [ScanLine, "Scan checks", "Test supported codes locally"],
  [Download, "Flexible exports", "SVG, PDF, PNG, JPEG and WebP"],
] as const;
const questions = [
  [
    "Do I need an account?",
    "No. Open the studio and create a code for free. To continue later, save a project file on your device.",
  ],
  [
    "Will my QR code expire?",
    "Qraft writes your content directly into a static code. The code itself has no expiry date. A link will work for as long as its destination stays available.",
  ],
  [
    "Can I change a link after printing?",
    "A printed QR always contains the same data. If you control the destination page, you can update that page. To change the encoded address, generate and print a new code.",
  ],
  [
    "What happens to my Wi-Fi password?",
    "Qraft encodes it in your browser. Anyone who has the QR code or project file can read the password, so share both with care.",
  ],
] as const;

export const metadata = pageMetadata("/");
export default function HomePage() {
  return (
    <div className="overview">
      <section className="hero shell">
        <div className="hero-copy">
          <h1>
            Craft codes
            <br />
            that work<span>.</span>
          </h1>
          <p>
            Design QR codes and barcodes, check how they scan, and export for print or screen. All
            in your browser.
          </p>
          <div className="home-actions">
            <Link className="ts-button button button--primary" href="/generate">
              Open code studio <ArrowRight size={20} />
            </Link>
            <a className="button button--secondary" href="#styles">
              Explore styles <ArrowDown size={17} />
            </a>
          </div>
        </div>
        <div
          className="hero-object"
          role="img"
          aria-label="Illustration of a QR code sculpted in layers of glass"
        />
      </section>
      <section className="shell highlights" aria-label="Studio features">
        {features.map(([Icon, title, copy]) => (
          <div key={title}>
            <Icon aria-hidden size={27} strokeWidth={1.65} />
            <div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          </div>
        ))}
      </section>
      <StyleDemo />
      <section className="stock">
        <div className="shell spread">
          <div>
            <h2>From shelf to shipping label.</h2>
            <p>
              Find a barcode by name or use case. Start with Code 128 for internal labels, or choose
              a retail format to check your product number.
            </p>
            <Link className="button button--secondary" href="/generate?mode=barcode">
              <Barcode size={20} />
              Open barcode studio
            </Link>
          </div>
          <div className="stock-label">
            <span>Qraft</span>
            <span>Code 128</span>
            <Image
              alt="Code 128 sample for QRAFT-128-001"
              src="/samples/barcode.png"
              unoptimized
              width={560}
              height={148}
            />
          </div>
        </div>
      </section>
      <div className="shell">
        <section className="lesson">
          <h2>Before you print.</h2>
          <div>
            <h3>Check the final design</h3>
            <p>
              Run the self-test in the studio to compare a decoded image with your content. Then
              scan a proof at the actual print size on the material you plan to use.
            </p>
            <Link href="/guides#quality">Read the print checklist</Link>
          </div>
        </section>
        <section className="lesson">
          <h2>Pick a file format.</h2>
          <dl>
            {[
              ["SVG", "Scale artwork for print and layout tools."],
              ["PNG", "Keep sharp edges and transparency."],
              ["JPEG", "Share an image with a solid background."],
              ["PDF", "Set a physical size or repeat a code on a sheet."],
              ["WebP", "Embed a compact image on a website."],
              [".qraft.json", "Save an editable copy on your device."],
            ].map(([file, use]) => (
              <div key={file}>
                <dt>{file}</dt>
                <dd>{use}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="lesson">
          <h2>Common questions.</h2>
          <div>
            {questions.map(([title, copy]) => (
              <details key={title}>
                <summary>
                  {title}
                  <Plus size={19} />
                </summary>
                <p>{copy}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="closing">
          <h2>What will your code do?</h2>
          <div className="shortcuts">
            {(
              [
                ["url", "Open a website"],
                ["wifi", "Join Wi-Fi"],
                ["vcard", "Share a contact"],
                ["event", "Add an event"],
              ] as const
            ).map(([type, label]) => (
              <Link key={type} className="button button--secondary" href={`/generate?type=${type}`}>
                <PayloadIcon id={type} />
                {label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
