"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/utils/motion";

/** Brings its children up in a few pixel-like steps the first time they are seen. */
export default function Reveal({ children, className, stagger = false }: { children: React.ReactNode; className?: string; stagger?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Content already on screen, or above it, stays put
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        gsap.from(stagger ? el.children : el, {
          y: 32,
          opacity: 0,
          duration: 0.5,
          ease: "steps(6)",
          stagger: stagger ? 0.08 : 0,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });
    },
    { scope: ref },
  );
  return <div ref={ref} className={className}>{children}</div>;
}
