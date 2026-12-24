"use client";

import { useRef } from "react";
import ScrollReveal from "../ui/ScrollReveal";
import { gsap, useGSAP, NB_EASE } from "@/lib/utils/motion";

type Job = {
  title: string;
  company: string;
  location: string;
  dates: string;
  type: string;
  achievements: string[];
};

const jobs: Job[] = [
  {
    title: "Open Source Contributor",
    company: "Social Winter of Code (SWOC)",
    location: "Remote",
    dates: "Nov 2026 – Present",
    type: "Open Source",
    achievements: [
      "Contributing to open-source projects with Git and GitHub.",
    ],
  },
  {
    title: "Product Engineering Intern",
    company: "SOCIO — Campus Event Platform (CHRIST Incubation and Consultancy Foundation)",
    location: "Bengaluru, India",
    dates: "Apr 2026 – Jun 2026",
    type: "Internship",
    achievements: [
      "Shipped the SOCIO mobile experience (PWA and Android app) from the first commit as lead contributor: 489 commits, 90% of the repository.",
      "Replaced manual event entry with real-time QR check-in that supports phone cameras and hardware scanners, with QR expiry and format validation.",
      "Built a push notification pipeline (OneSignal and Web Push) with admin broadcasts for web and Android.",
      "Delivered Google Wallet passes, a redesigned event pass, a role-based catering dashboard, XLSX exports and an AI assistant across 190 commits to the main platform.",
      "Fixed high-severity dependency vulnerabilities and stabilised the auth flow.",
    ],
  },
  {
    title: "Web Developer & Organising Committee Member",
    company: "Centre for Peace Praxis, CHRIST University",
    location: "Bengaluru, India",
    dates: "Jul 2025 – Present",
    type: "Part-time",
    achievements: [
      "Built and maintain the centre's official website as a responsive, Git-managed project.",
      "Help plan and run academic and peacebuilding events as a core committee member.",
      "Turn the committee's goals into web features that students and visitors can easily use.",
    ],
  },
];

export default function Experience() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (railRef.current) {
          gsap.from(railRef.current, {
            scaleY: 0,
            duration: 0.65,
            ease: NB_EASE,
            transformOrigin: "top center",
            clearProps: "transform",
            scrollTrigger: {
              trigger: timelineRef.current,
              start: "top 82%",
              once: true,
            },
          });
        }

        gsap.from(".exp-card", {
          opacity: 0,
          x: -18,
          duration: 0.45,
          stagger: 0.14,
          ease: NB_EASE,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 82%",
            once: true,
          },
        });
      });
    },
    { scope: timelineRef }
  );

  return (
    <section id="experience" className="section-padding bg-white border-b-2 border-[#0A0A0A]">
      <ScrollReveal>
        <div className="max-w-7xl mx-auto">
          {/* Section header */}
          <div className="flex items-center gap-3 mb-10">
            <span className="w-4 h-4 bg-[#E3000F] border-2 border-[#0A0A0A] inline-block" />
            <h2 className="font-black text-3xl md:text-4xl uppercase tracking-tight text-[#0A0A0A]">EXPERIENCE</h2>
          </div>

          {/* Timeline container */}
          <div ref={timelineRef} className="relative pl-7 ml-2 space-y-10">
            {/* Animated vertical timeline rail */}
            <div
              ref={railRef}
              aria-hidden="true"
              className="absolute left-0 top-0 bottom-0 w-1 bg-[#E3000F] origin-top"
            />

            {jobs.map((job, i) => (
              <div key={i} className="relative exp-card">
                {/* Timeline dot */}
                <div className="absolute -left-[32px] top-6 w-3 h-3 bg-[#E3000F] border-2 border-[#0A0A0A] rounded-none" />

                {/* Experience card */}
                <div className="border-2 border-[#0A0A0A] bg-[#FFF5F5] p-5 shadow-[5px_5px_0px_#0A0A0A] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0px_#0A0A0A] rounded-none transition-all">
                  {/* Header */}
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-4">
                    <div>
                      <span className="inline-block px-2 py-0.5 border border-[#0A0A0A] bg-white text-xs font-mono font-bold text-[#0A0A0A] shadow-[1.5px_1.5px_0px_#0A0A0A] mb-2">
                        {job.type}
                      </span>
                      <h3 className="font-black uppercase text-lg text-[#0A0A0A] leading-snug">
                        {job.company}
                      </h3>
                      <p className="font-mono text-sm text-[#E3000F] font-bold mt-0.5">
                        {job.title}
                      </p>
                    </div>

                    <div className="flex flex-col gap-1.5 md:items-end shrink-0">
                      <span className="border-2 border-[#0A0A0A] bg-white font-mono text-xs px-2 py-0.5 shadow-[2px_2px_0px_#0A0A0A] text-[#0A0A0A] font-bold whitespace-nowrap">
                        {job.dates}
                      </span>
                      <span className="text-xs text-[#666666] font-mono">
                        {job.location}
                      </span>
                    </div>
                  </div>

                  {/* Achievements */}
                  <ul className="space-y-2.5 text-[#3a3a3a] text-sm font-medium">
                    {job.achievements.map((point, pi) => (
                      <li key={pi} className="flex gap-2.5 items-start">
                        <span className="text-[#E3000F] font-bold shrink-0 mt-0.5">■</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
