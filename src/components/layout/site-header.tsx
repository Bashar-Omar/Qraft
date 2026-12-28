"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { QraftLogo } from "@/components/brand/qraft-logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { PRIMARY_NAV, SITE } from "@/lib/site";

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="shell head-inner">
        <Link href="/" aria-label="Qraft home" onClick={() => setOpen(false)}>
          <QraftLogo />
        </Link>
        <button
          ref={toggle}
          className="menu-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-controls="site-navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="site-navigation" aria-label="Primary navigation" data-open={open}>
          {PRIMARY_NAV.map((item) => (
            <Link
              href={item.href}
              aria-current={path === item.href ? "page" : undefined}
              key={item.href}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <a
            className="repo"
            href={SITE.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="View Qraft on GitHub"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width="22" fill="currentColor">
              <path d="M12 .297a12 12 0 0 0-3.79 23.389c.6.11.82-.26.82-.578v-2.23c-3.338.726-4.042-1.416-4.042-1.416-.546-1.386-1.333-1.755-1.333-1.755-1.09-.746.083-.73.083-.73 1.205.086 1.84 1.237 1.84 1.237 1.07 1.834 2.808 1.304 3.492.998.107-.776.418-1.305.76-1.605-2.665-.302-5.466-1.332-5.466-5.93 0-1.31.47-2.38 1.236-3.22-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.552 3.297-1.23 3.297-1.23.653 1.652.242 2.873.118 3.176.77.84 1.235 1.91 1.235 3.22 0 4.61-2.806 5.625-5.478 5.923.43.372.814 1.102.814 2.222v3.286c0 .32.216.694.825.577A12 12 0 0 0 12 .297Z" />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}
