"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { smoothScrollTo } from "@/lib/utils/smoothScroll";
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  prefersReducedMotion,
  NB_EASE,
} from "@/lib/utils/motion";

interface NavItem {
  readonly label: string;
  readonly href: string;
}

const navItems: readonly NavItem[] = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Workflow", href: "#workflow" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "GitHub", href: "#github" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [activeSection, setActiveSection] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);

  const handleBrandHover = () => {
    const brandEl = brandRef.current;
    if (prefersReducedMotion() || !brandEl) return;
    const brackets = brandEl.querySelectorAll(".brand-bracket");
    const node = brandEl.querySelector(".brand-node");

    gsap.fromTo(
      brackets,
      { strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        duration: 0.34,
        ease: NB_EASE,
        stagger: 0.06,
        overwrite: "auto",
      }
    );

    if (node) {
      gsap.fromTo(
        node,
        { scale: 0.6, transformOrigin: "50% 50%" },
        {
          scale: 1,
          duration: 0.28,
          ease: NB_EASE,
          overwrite: "auto",
        }
      );
    }
  };

  useGSAP(
    () => {
      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: document.documentElement,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.12,
            },
          }
        );
      }

      if (!isHome) {
        setActiveSection("");
        return;
      }

      const sectionIds = navItems.map((item) => item.href.slice(1));
      const triggers: ScrollTrigger[] = [];

      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;

        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: "top 35%",
            end: "bottom 35%",
            onEnter: () => setActiveSection(id),
            onEnterBack: () => setActiveSection(id),
          })
        );
      });

      const heroEl = document.getElementById("hero");
      if (heroEl) {
        triggers.push(
          ScrollTrigger.create({
            trigger: heroEl,
            start: "top top",
            end: "bottom 40%",
            onEnter: () => setActiveSection(""),
            onEnterBack: () => setActiveSection(""),
          })
        );
      }

      return () => {
        triggers.forEach((t) => t.kill());
      };
    },
    { dependencies: [isHome, pathname] }
  );

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (isHome && href.startsWith("#")) {
      e.preventDefault();
      smoothScrollTo(href);
      setMobileMenuOpen(false);
    } else {
      setMobileMenuOpen(false);
    }
  };

  const handleDownload = () => {
    fetch("/api/analytics/download", { method: "POST" }).catch(() => {});
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b-2 border-[#0A0A0A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link
          ref={brandRef}
          href="/"
          onMouseEnter={handleBrandHover}
          onClick={(e) => {
            if (isHome) {
              e.preventDefault();
              smoothScrollTo("#");
            }
          }}
          className="group flex items-center gap-2 font-black text-xl uppercase tracking-tighter text-[#0A0A0A] hover:opacity-85 transition-opacity"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M7 3H3V17H7"
              stroke="#0A0A0A"
              strokeWidth="2.2"
              strokeLinecap="square"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="0"
              className="brand-bracket transition-transform duration-200 group-hover:-translate-x-[0.5px]"
            />
            <path
              d="M13 3H17V17H13"
              stroke="#0A0A0A"
              strokeWidth="2.2"
              strokeLinecap="square"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="0"
              className="brand-bracket transition-transform duration-200 group-hover:translate-x-[0.5px]"
            />
            <rect
              x="8"
              y="8"
              width="4"
              height="4"
              fill="#E3000F"
              className="brand-node transition-colors duration-200 group-hover:fill-[#0A0A0A]"
            />
          </svg>
          <span>
            Surya<span className="text-[#E3000F]">.</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden md:flex items-center gap-6"
          aria-label="Desktop Navigation"
        >
          {navItems.map((item) => {
            const targetHref = isHome ? item.href : `/${item.href}`;
            const isActive = isHome
              ? activeSection === item.href.slice(1)
              : item.label === "Projects" && pathname.startsWith("/projects");

            return (
              <Link
                key={item.href}
                href={targetHref}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`text-xs uppercase font-bold text-[#0A0A0A] tracking-wider transition-all py-1 ${
                  isActive
                    ? "underline decoration-[#E3000F] decoration-[3px] underline-offset-4"
                    : "hover:underline hover:decoration-[#E3000F] hover:decoration-[3px] hover:underline-offset-4"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* Resume CTA */}
          <a
            href="/resume.pdf"
            download="Suryachalam_VM_Resume.pdf"
            onClick={handleDownload}
            className="bg-[#E3000F] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A]
                       hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#0A0A0A]
                       px-4 py-1.5 font-bold uppercase rounded-none transition-all text-xs tracking-wider"
          >
            Resume
          </a>
        </nav>

        {/* Mobile menu toggle button */}
        <div className="md:hidden flex items-center">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close Menu" : "Open Menu"}
            aria-expanded={mobileMenuOpen}
            className="p-2 border-2 border-[#0A0A0A] bg-white text-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[0px_0px_0px_#0A0A0A] transition-all rounded-none"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Scroll-driven reading progress hairline */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[3px] bg-transparent pointer-events-none overflow-hidden"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full bg-[#E3000F] origin-left scale-x-0"
        />
      </div>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.15 }}
            className="md:hidden absolute top-16 left-0 right-0 bg-white border-b-2 border-[#0A0A0A] z-40 px-6 py-6 flex flex-col gap-4 shadow-[4px_4px_0px_#0A0A0A]"
          >
            {navItems.map((item) => {
              const targetHref = isHome ? item.href : `/${item.href}`;
              const isActive = isHome
                ? activeSection === item.href.slice(1)
                : item.label === "Projects" && pathname.startsWith("/projects");

              return (
                <Link
                  key={item.href}
                  href={targetHref}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`text-base uppercase font-black text-[#0A0A0A] py-2 border-b border-gray-200 ${
                    isActive ? "text-[#E3000F]" : "hover:text-[#E3000F]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <a
              href="/resume.pdf"
              download="Suryachalam_VM_Resume.pdf"
              onClick={handleDownload}
              className="bg-[#E3000F] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A]
                         hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#0A0A0A]
                         py-3 text-center font-bold uppercase rounded-none transition-all text-sm tracking-wider w-full mt-2"
            >
              Resume
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
