import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { QraftLogo } from "@/components/brand/qraft-logo";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer>
      <div className="shell foot-inner">
        <Link href="/" aria-label="Qraft home">
          <QraftLogo />
        </Link>
        <p>Free to use. Made for your browser.</p>
        <Link href="/privacy">Privacy</Link>
        <Link href="/guides">Guides</Link>
        <a href={SITE.githubUrl} target="_blank" rel="noreferrer">
          GitHub <ArrowUpRight size={16} />
        </a>
      </div>
    </footer>
  );
}
