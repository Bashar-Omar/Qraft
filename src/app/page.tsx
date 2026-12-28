import { PrintScale } from "@/components/brand/print-scale";
import { pageMetadata } from "@/lib/metadata";
import { PayloadIcon } from "@/features/generator/components/payload-icon";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  QrCode,
  Layers3,
  ShieldCheck,
  ScanLine,
  LockKeyhole,
  Barcode,
  Plus,
} from "lucide-react";
import { StyleDemo } from "@/components/brand/style-demo";
import { CodeSculpture } from "@/components/brand/code-sculpture";
import "./home.css";

const features = [
  [QrCode, "Create QR", "Links, Wi-Fi & more", "/generate"],
  [Barcode, "Barcodes", "Retail & shipping", "/generate?mode=barcode"],
  [ScanLine, "Scan a code", "Camera or image", "/scan"],
  [Layers3, "Batch create", "From a spreadsheet", "/batch"],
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
      <div className="hero-field">
        <section className="hero shell">
          <div className="hero-copy">
            <h1 className="ts-title">
              Craft codes
              <br />
              that <span>work.</span>
            </h1>
            <p>
              Design, scan and print QR codes and barcodes. Free, open source and private by
              default.
            </p>
            <div className="home-actions">
              <Link className="ts-button button button--primary" href="/generate">
                Open code studio <ArrowRight size={20} />
              </Link>
              <a className="button button--secondary" href="#styles">
                Explore styles <ArrowDown size={16} />
              </a>
            </div>
          </div>
          <CodeSculpture />
        </section>
        <section className="shell highlights" aria-label="Studio features">
          {features.map(([Icon, title, copy, href]) => (
            <Link href={href} key={title}>
              <span className="launch-tile">
                <Icon aria-hidden size={25} strokeWidth={1.7} />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
              <ArrowUpRight aria-hidden size={17} />
            </Link>
          ))}
          <Link href="/privacy" className="privacy-hint">
            <LockKeyhole size={14} />
            <span>Private by design</span>
          </Link>
        </section>
      </div>
      <StyleDemo />
      <section className="stock">
        <div className="shell spread">
          <div>
            <h2>Ready for the shelf.</h2>
            <p>
              Find a barcode by name or use case. Start with Code 128 for internal labels, or choose
              a retail format to check your product number.
            </p>
            <Link className="button button--secondary" href="/generate?mode=barcode">
              <Barcode size={20} />
              Open barcode studio
            </Link>
          </div>
          <div className="carton">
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
        </div>
      </section>
      <div className="shell">
        <section className="lesson print-lesson">
          <div>
            <h2>Before you print.</h2>
            <h3>
              <ShieldCheck size={22} />
              Check the final design
            </h3>
            <p>
              Run the self-test in the studio to compare a decoded image with your content. Then
              scan a proof at the actual print size on the material you plan to use.
            </p>
            <Link href="/guides#quality">Read the print checklist</Link>
          </div>
          <PrintScale />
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
