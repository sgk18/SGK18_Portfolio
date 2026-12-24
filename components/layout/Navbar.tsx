"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { trackResumeDownload } from "@/lib/analytics/track";

const LINKS = [
  { label: "Work", hash: "#work" },
  { label: "Projects", hash: "#projects" },
  { label: "Experience", hash: "#experience" },
  { label: "Skills", hash: "#skills" },
  { label: "About", hash: "#about" },
  { label: "Contact", hash: "#contact" },
];

export default function Navbar() {
  const home = usePathname() === "/";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const links = LINKS.map(({ label, hash }) => {
    const props = {
      className: "block px-2 py-2 font-pixel text-xl text-ink hover:text-bloom",
      onClick: () => setOpen(false),
    };
    return (
      <li key={hash}>
        {/* On the homepage Lenis handles plain hash links */}
        {home ? <a href={hash} {...props}>{label}</a> : <Link href={`/${hash}`} {...props}>{label}</Link>}
      </li>
    );
  });

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <nav aria-label="Main" className="px-box mx-auto max-w-6xl bg-card">
        <div className="flex items-center justify-between gap-3 px-3 py-1.5 sm:px-4">
          <Link href="/" className="px-1 py-1 font-pixel text-3xl text-ink">
            Surya
          </Link>
          <ul className="hidden items-center gap-2 lg:flex">{links}</ul>
          <div className="flex items-center gap-1">
            <Link href="/play" className="px-btn px-btn-sm">Play</Link>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" onClick={trackResumeDownload} className="px-btn px-btn-sm px-btn-main hidden sm:inline-flex">
              Resume
            </a>
            <button type="button" className="p-2 text-ink lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
        {open && (
          <ul id="mobile-menu" className="grid grid-cols-2 border-t-[3px] border-ink px-3 py-2 lg:hidden">
            {links}
            <li className="sm:hidden">
              <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" onClick={trackResumeDownload} className="block px-2 py-2 font-pixel text-xl text-bloom">
                Resume
              </a>
            </li>
          </ul>
        )}
      </nav>
    </header>
  );
}
