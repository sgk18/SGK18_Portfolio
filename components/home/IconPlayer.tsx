"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/utils/motion";

const FRAMES = 48;
const FRAME_MS = 40;

/** Plays the icon sheets inside it with one shared timer, only while they are on screen. */
export default function IconPlayer({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box || prefersReducedMotion()) return;
    // One observer per group: tracking every icon separately is slow
    const groups = new Map(
      [...box.querySelectorAll("ul")].map((list) => [list as Element, [...list.querySelectorAll<HTMLElement>(".sheet")]]),
    );
    const playing = new Set<HTMLElement[]>();
    let raf = 0;
    let shown = -1;

    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      const step = Math.floor(ms / FRAME_MS);
      if (step === shown) return;
      shown = step;
      for (const sheets of playing) {
        // Neighbours start at different moments
        sheets.forEach((sheet, i) => {
          sheet.style.transform = `translateX(${((step + i * 17) % FRAMES) * -80}px)`;
        });
      }
    };
    const watcher = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const sheets = groups.get(target);
        if (!sheets) continue;
        if (isIntersecting) playing.add(sheets);
        else playing.delete(sheets);
      }
      cancelAnimationFrame(raf);
      if (playing.size) raf = requestAnimationFrame(loop);
    });
    groups.forEach((_, list) => watcher.observe(list));
    return () => {
      cancelAnimationFrame(raf);
      watcher.disconnect();
    };
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
