"use client";

import { useRef } from "react";
import { activities, jobs } from "@/data/profile";
import { gsap, useGSAP } from "@/lib/utils/motion";
import { Section, Title } from "./ui";

const ENTRIES = [
  ...jobs.map((job) => ({ title: job.title, org: job.company, date: job.dates, points: job.achievements })),
  ...activities.map((a) => ({ title: a.title, org: a.org, date: a.date, points: a.points })),
];

export default function Experience() {
  const trail = useRef<HTMLDivElement>(null);

  // The line fills in as you scroll past it
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const scrollTrigger = { trigger: trail.current, start: "top 55%", end: "bottom 55%", scrub: 0.6 };
        gsap.to(".trail-tip", { top: "100%", ease: "none", scrollTrigger });
        gsap.fromTo(".trail-done", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger });
      });
    },
    { scope: trail },
  );

  return (
    <Section id="experience" className="bg-petal">
      <Title note="Internships, club work and events. Open any stop for the details.">Where I&apos;ve worked</Title>
      <div ref={trail} className="relative pl-12 sm:pl-20">
        <div aria-hidden="true" className="absolute bottom-0 left-3 top-0 w-1 bg-[#f2b3cb] sm:left-6">
          <div className="trail-done h-full origin-top bg-bloom" />
        </div>
        <div aria-hidden="true" className="trail-tip px-box px-thin absolute left-3 top-0 z-10 !m-0 size-3 -translate-x-1 bg-bloom sm:left-6" />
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
