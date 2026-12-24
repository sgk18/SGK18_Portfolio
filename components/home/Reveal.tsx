"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/utils/motion";

/** Lets its content glide up into place the first time it is seen. */
export default function Reveal({ children, className, stagger = false }: { children: React.ReactNode; className?: string; stagger?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    // Content already on screen, or above it, stays put
    if (!el || prefersReducedMotion() || el.getBoundingClientRect().top < window.innerHeight) return;
    const items = stagger ? ([...el.children] as HTMLElement[]) : [el];
    items.forEach((item) => item.classList.add("reveal-wait"));
    const show = () => {
      watcher.disconnect();
      items.forEach((item, i) => {
        item.classList.remove("reveal-wait");
        item.animate(
          [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }],
          { duration: 650, delay: i * 70, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" },
        );
      });
    };
    const watcher = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting || entry.boundingClientRect.top < 0) && show(),
      { rootMargin: "0px 0px -10% 0px" },
    );
    watcher.observe(el);
    return () => {
      watcher.disconnect();
      items.forEach((item) => item.classList.remove("reveal-wait"));
    };
  }, [stagger]);

  return <div ref={ref} className={className}>{children}</div>;
}
