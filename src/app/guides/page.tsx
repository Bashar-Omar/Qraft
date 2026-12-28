import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { ArrowRight, ScanLine, SwatchBook, Download, FolderOpen, ShieldCheck } from "lucide-react";
import "./guides.css";
const guides = [
  {
    id: "design",
    title: "Design a QR code",
    icon: SwatchBook,
    steps: [
      [
        "Choose the scan action",
        "Pick URL to open a page, Wi-Fi to share network details or Contact to save a vCard. Read the encoded content in the inspector before sharing.",
      ],
      [
        "Style the pattern",
        "Start with a preset. Modules are the small shapes that carry data. The eye frames and dots form the three large markers in the corners.",
      ],
      [
        "Add a logo",
        "Choose a PNG, JPEG or WebP file up to 4 MiB. Start with a small logo and apply the recommended correction settings. Check the preview for warnings.",
      ],
    ],
  },
  {
    id: "quality",
    title: "Check before printing",
    icon: ScanLine,
    steps: [
      [
        "Keep the border clear",
        "Leave the blank border around a QR code intact. It should be at least four modules wide on every side. Keep text and graphics outside it.",
      ],
      [
        "Check the background",
        "Use a dark pattern on a light surface. For transparent codes, check the actual background in your layout.",
      ],
      [
        "Run the self-test",
        "Under Quality Assistant, select Run self-test. Qraft tries to read the rendered image locally. For barcodes, look for the self-test label. Render-only formats need a separate scanner.",
      ],
      [
        "Print a proof",
        "Try the final size, material, lighting and viewing distance. Scan from more than one device and confirm the result matches your content.",
      ],
    ],
  },
  {
    id: "export",
    title: "Export for print or screen",
    icon: Download,
    steps: [
      [
        "For print",
        "Use Print & PDF to set the width including the clear border. Choose Code only for an artboard, or select a sheet and set rows and columns. Print at actual size. Plain QR stays vector. Styled codes and barcodes use embedded PNGs.",
      ],
      [
        "For screens",
        "PNG keeps edges crisp. WebP supports transparency too. JPEG adds a white base behind transparent areas.",
      ],
      [
        "Copy into another app",
        "Copy SVG places the artwork markup on your clipboard. Copy PNG places the rendered image there. Use Download instead if your browser blocks clipboard access.",
      ],
      [
        "Read the actual size",
        "The size selector sets a target. Qraft fits whole pixels to the grid so the output may differ slightly. Check the dimensions beside the selector.",
      ],
    ],
  },
  {
    id: "projects",
    title: "Reuse a design",
    icon: FolderOpen,
    steps: [
      [
        "Save your starting point",
        "In Export, choose Save .qraft.json. Your file includes content and design settings, including any embedded logo.",
      ],
      [
        "Make a variation",
        "Save your current work before choosing Open project. Pick your saved file, change its content, then run the self-test again. Save the variation under a different name.",
      ],
    ],
  },
  {
    id: "scan",
    title: "Read a code",
    icon: ScanLine,
    steps: [
      [
        "Choose an image or camera",
        "On Scan, choose or paste a PNG, JPEG or WebP. You can also start the camera and allow access. Use the light control if your camera supports it. Qraft stops the camera after a result, when you leave the page or when you switch tabs.",
      ],
      [
        "Check what you found",
        "Review the decoded text and host before choosing to open a link. Create QR from result copies the exact text to the editor. Clear result to start over.",
      ],
    ],
  },
  {
    id: "batch",
    title: "Generate from CSV",
    icon: Download,
    steps: [
      [
        "Map your columns",
        "Try the Batch sample or download the template. Use UTF-8 with a header and separate columns with commas, semicolons or tabs. Match the headers to a website, text, Wi-Fi or barcode entry. Row numbers count data records after the header.",
      ],
      [
        "Check the sample",
        "Review invalid rows and download the error list. Correct the CSV and import again, or download a ZIP containing only successful codes.",
      ],
      [
        "Print different codes on one sheet",
        "Select PDF in Export format. Choose A4 or Letter for 15 cells per page. Check the page numbers in Review rows. Invalid entries are skipped and the remaining codes keep their original order.",
      ],
      [
        "Protect private fields",
        "The ZIP includes a file manifest. Keep credentials out of filenames. Anyone with the codes can recover their contents.",
      ],
    ],
  },
  {
    id: "privacy",
    title: "Share safely",
    icon: ShieldCheck,
    steps: [
      [
        "Treat the code like its contents",
        "Anyone with a copy can read the encoded data, including Wi-Fi credentials and contact details. Store project files accordingly.",
      ],
      [
        "Review destinations",
        "Qraft does not visit your link to generate the code. Verify the host in the payload inspector before opening or sharing it.",
      ],
    ],
  },
] as const;
export const metadata = pageMetadata("/guides");
export default function GuidesPage() {
  return (
    <article className="shell manual">
      <h1>Studio guides.</h1>
      <p className="manual-intro">Choose a format, test your design and prepare a print file.</p>
      <div className="manual-layout">
        <aside aria-label="Guide sections">
          {guides.map(({ id, icon: Icon, title }) => (
            <a key={id} href={"#" + id}>
              <Icon size={18} />
              {title}
            </a>
          ))}
        </aside>
        <div>
          {guides.map(({ id, title, steps }) => (
            <section id={id} key={id}>
              <h2>{title}</h2>
              {steps.map(([heading, text]) => (
                <div key={heading}>
                  <h3>{heading}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </section>
          ))}
          <Link className="button button--primary" href="/generate">
            Open code studio
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
