import Link from "next/link";
import { SITE } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import "../guides/guides.css";

export const metadata = pageMetadata("/privacy");

const sections = [
  [
    "processing",
    "What stays on your device",
    "Qraft creates and reads codes in your browser. The app processes your text, logos, images, spreadsheets and project files locally. There is no Qraft account, server-side code history or scan tracking.",
  ],
  [
    "camera",
    "Camera and clipboard",
    "Scanning starts when you request camera access. Qraft uses video only and stops the stream after detection, when you stop it or when the page is hidden. Your browser controls camera permissions. Pasting an image sends that image to the local scanner. Copying places the selected content on your system clipboard.",
  ],
  [
    "network",
    "When your browser connects",
    "The hosting service receives ordinary requests for pages, fonts, scripts and other assets. Qraft does not look up the destination of a code. Opening a link takes you to another site, which can receive your request. Check the host before you continue.",
  ],
  [
    "storage",
    "What remains after use",
    "Qraft stores your theme preference in this browser. It does not automatically save your drafts or scan results. Browser history, autofill, clipboard history and downloads are controlled by your device. Clear sensitive clipboard content and delete files you no longer need.",
  ],
  [
    "sharing",
    "Before sharing a file",
    "Anyone with a readable code may recover its contents, including Wi-Fi passwords and contact data. Editable projects contain the original inputs and can include your logo. Archive manifests list filenames, so choose non-sensitive names.",
  ],
] as const;
export default function PrivacyPage() {
  return (
    <article className="shell manual">
      <h1>Privacy</h1>
      <p className="manual-intro">
        How Qraft handles files, camera access and the codes you create.
      </p>
      <div className="manual-layout">
        <aside aria-label="Privacy topics">
          {sections.map(([id, title]) => (
            <a key={id} href={"#" + id}>
              {title}
            </a>
          ))}
        </aside>
        <div>
          {sections.map(([id, title, copy]) => (
            <section key={id} id={id}>
              <h2>{title}</h2>
              <p>{copy}</p>
            </section>
          ))}
          <div className="privacy-links">
            <Link href="/guides#privacy">Sharing guide</Link>
            <a href={SITE.githubUrl}>Source code</a>
            <a href={SITE.githubUrl + "/blob/main/LICENSE"}>License</a>
            <a href={SITE.githubUrl + "/blob/main/SECURITY.md"}>Report a concern</a>
          </div>
        </div>
      </div>
    </article>
  );
}
