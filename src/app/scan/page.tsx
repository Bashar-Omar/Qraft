import Image from "next/image";
import Link from "next/link";
import { Scan, ArrowRight } from "lucide-react";
import "../tools.css";

export const metadata = { title: "Scan" };
export default function ScanPage() {
  return (
    <section className="shell tool-page">
      <div>
        <h1>Scan a code.</h1>
        <p>
          Camera and image scanning are planned. To check a code you’re designing now, use the local
          self-test in the studio.
        </p>
        <Link className="button button--primary" href="/generate">
          Open code studio <ArrowRight size={18} />
        </Link>
        <Link className="tool-link" href="/guides#quality">
          How to test a code
        </Link>
      </div>
      <figure className="work-sample">
        <div className="focus-frame">
          <Scan aria-hidden strokeWidth={0.55} />
          <Image
            alt="Sample QR code for https://example.com"
            width={260}
            height={260}
            unoptimized
            src="/samples/pure-mono.png"
          />
        </div>
        <figcaption>
          Sample link <strong>https://example.com</strong>
        </figcaption>
      </figure>
    </section>
  );
}
