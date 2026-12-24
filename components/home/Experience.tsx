"use client";

import { useEffect, useRef } from "react";
import { activities, jobs } from "@/data/profile";
import { prefersReducedMotion } from "@/lib/utils/motion";
import { Section, Title } from "./ui";

const ENTRIES = [
  ...jobs.map((job) => ({ title: job.title, org: job.company, date: job.dates, points: job.achievements })),
  ...activities.map((a) => ({ title: a.title, org: a.org, date: a.date, points: a.points })),
];

export default function Experience() {
  const trail = useRef<HTMLDivElement>(null);

  // The line fills in as you scroll past it
  useEffect(() => {
    const box = trail.current;
    const done = box?.querySelector<HTMLElement>(".trail-done");
    const tip = box?.querySelector<HTMLElement>(".trail-tip");
    if (!box || !done || !tip || prefersReducedMotion()) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const { top, height } = box.getBoundingClientRect();
      const share = Math.min(1, Math.max(0, (window.innerHeight * 0.55 - top) / height));
      done.style.transform = `scaleY(${share})`;
      tip.style.transform = `translateY(${share * 100}%)`;
    };
    const queue = () => {
      raf ||= requestAnimationFrame(draw);
    };
    const watcher = new IntersectionObserver(([entry]) => {
      queue();
      if (entry.isIntersecting) window.addEventListener("scroll", queue, { passive: true });
      else window.removeEventListener("scroll", queue);
    });
    // Opening an entry makes the trail longer
    const resizer = new ResizeObserver(queue);
    watcher.observe(box);
    resizer.observe(box);
    return () => {
      cancelAnimationFrame(raf);
      watcher.disconnect();
      resizer.disconnect();
      window.removeEventListener("scroll", queue);
    };
  }, []);

  return (
    <Section id="experience" className="bg-petal">
      <Title note="Internships, club work and events. Open any stop for the details.">Where I&apos;ve worked</Title>
      <div ref={trail} className="relative pl-12 sm:pl-20">
        <div aria-hidden="true" className="absolute bottom-0 left-3 top-0 w-1 bg-[#f2b3cb] sm:left-6">
          <div className="trail-done h-full origin-top bg-bloom" />
        </div>
        <div aria-hidden="true" className="trail-tip pointer-events-none absolute bottom-0 left-3 top-0 z-10 sm:left-6">
          <div className="px-box px-thin !m-0 size-3 -translate-x-1 bg-bloom" />
        </div>
        <ol className="space-y-3">
          {ENTRIES.map((entry, i) => (
            <li key={entry.title + entry.date}>
              <details open={i === 1} className="group/entry px-box bg-card">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-4 [&::-webkit-details-marker]:hidden sm:px-5">
                  <span className="min-w-0">
                    <span className="block font-pixel text-3xl leading-tight">{entry.title}</span>
                    <span className="mt-0.5 block text-soft">{entry.org}</span>
                    <span className="mt-1 block text-sm font-semibold text-bloom">{entry.date}</span>
                  </span>
                  <span aria-hidden="true" className="font-pixel text-4xl leading-none text-bloom">
                    <span className="group-open/entry:hidden">+</span>
                    <span className="hidden group-open/entry:inline">-</span>
                  </span>
                </summary>
                <ul className="space-y-2 px-4 pb-5 sm:px-5">
                  {entry.points.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2 size-2 shrink-0 bg-bloom" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
