"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { prefersReducedMotion } from "@/lib/utils/motion";

export default function LenisProvider() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduced = prefersReducedMotion();

    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      allowNestedScroll: true,
      smoothWheel: !reduced,
      lerp: reduced ? 1 : 0.11,
    });

    lenisRef.current = lenis;

    const handleMediaChange = (e: MediaQueryListEvent) => {
      lenis.options.smoothWheel = !e.matches;
      lenis.options.lerp = e.matches ? 1 : 0.11;
    };
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    mql.addEventListener("change", handleMediaChange);

    return () => {
      mql.removeEventListener("change", handleMediaChange);
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  // Reset scroll cleanly on route navigation (when there is no hash target)
  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis && !window.location.hash) {
      lenis.scrollTo(0, { immediate: true });
    }
  }, [pathname]);

  return null;
}
