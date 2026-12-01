"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, NB_EASE } from "@/lib/utils/motion";

type WorkflowStep = {
  id: string;
  phase: string;
  title: string;
  summary: string;
  stack: string[];
  proofLabel: string;
  proof: string;
};

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: "01",
    phase: "PHASE 01",
    title: "Architect & Data Model",
    summary:
      "Schema-first domain modeling across relational, graph, and document stores with strict boundary validation before a single route ships.",
    stack: ["PostgreSQL", "Prisma", "Neo4j", "Oracle DB", "Zod", "JOSE/JWT"],
    proofLabel: "Schema & Boundary Discipline",
    proof:
      "Modeled relational schemas with Prisma + PostgreSQL and Oracle DB, graph relationships in Neo4j, and strict runtime contracts via Zod and JOSE/JWT at every API boundary.",
  },
  {
    id: "02",
    phase: "PHASE 02",
    title: "Cache & Offline-First",
    summary:
      "Sub-second reads and resilient field reliability using distributed caching, local IndexedDB queues, and background sync with cooldown deduplication.",
    stack: ["Valkey", "IndexedDB / Dexie.js", "Background Sync", "Cooldown Dedup"],
    proofLabel: "SOCIO Production Telemetry",
    proof:
      "Implemented a Valkey (Redis-compatible) caching layer for sessions, notification queues, and live attendance counters, plus an offline-first IndexedDB/Dexie.js QR scanner with cooldown duplicate prevention.",
  },
  {
    id: "03",
    phase: "PHASE 03",
    title: "Realtime & Multi-Platform",
    summary:
      "Simultaneous delivery across Web, PWA, and Native Android through unified notification pipelines and service worker orchestration.",
    stack: ["Next.js", "Capacitor", "OneSignal", "FCM", "Web Push / VAPID", "Service Workers"],
    proofLabel: "Cross-Surface Delivery",
    proof:
      "Built unified push infrastructure with OneSignal, FCM, Web Push/VAPID, and Service Workers to ship features across Web, PWA, and Native Android (Capacitor) simultaneously.",
  },
  {
    id: "04",
    phase: "PHASE 04",
    title: "Instrument & Ship",
    summary:
      "Telemetry, structured logging, CI/CD pipelines, and performance profiling to measure actual bottlenecks before optimizing.",
    stack: ["GitHub Actions", "Docker", "Vercel", "OCI / AWS"],
    proofLabel: "Measure-First Release Loop",
    proof:
      "Containerized services with Docker and automated GitHub Actions pipelines targeting Vercel and OCI / AWS—instrumenting structured logs and profiling hot paths prior to optimization.",
  },
];

export default function EngineeringWorkflow() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const desktopProgressRef = useRef<SVGPathElement>(null);
  const mobileProgressRef = useRef<SVGPathElement>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const triggerConfig = {
          trigger: gridRef.current,
          start: "top 82%",
          once: true,
        };

        [desktopProgressRef.current, mobileProgressRef.current].forEach((path) => {
          if (!path) return;
          const totalLength = path.getTotalLength();
          gsap.set(path, {
            strokeDasharray: totalLength,
            strokeDashoffset: totalLength,
          });
          gsap.to(path, {
            strokeDashoffset: 0,
            duration: 0.95,
            ease: NB_EASE,
            clearProps: "strokeDashoffset,strokeDasharray",
            scrollTrigger: triggerConfig,
          });
        });

        gsap.from(".workflow-step", {
          opacity: 0,
          y: 20,
          duration: 0.42,
          stagger: 0.1,
          ease: NB_EASE,
          clearProps: "transform,opacity",
          scrollTrigger: triggerConfig,
        });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".workflow-step", { opacity: 1, y: 0 });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="workflow"
      ref={sectionRef}
      className="section-padding bg-[#FFF5F5] border-b-2 border-[#0A0A0A]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <div className="flex items-center gap-3 mb-10">
          <span className="w-4 h-4 bg-[#E3000F] border-2 border-[#0A0A0A] inline-block" />
          <h2 className="font-black text-3xl md:text-4xl uppercase tracking-tight text-[#0A0A0A]">
            ENGINEERING BLUEPRINT
          </h2>
        </div>

        {/* Sub-header & sequential step bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mt-[-20px] mb-10">
          <p className="text-[#3a3a3a] font-medium max-w-2xl leading-relaxed">
            A sequential <span className="font-mono font-bold text-[#0A0A0A]">01 → 04</span>{" "}
            systems blueprint from schema contract to production telemetry. Select any stage to
            inspect its verified production proof.
          </p>

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Engineering blueprint stages"
          >
            {WORKFLOW_STEPS.map((step, idx) => {
              const isActive = activeIndex === idx;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={`px-2.5 py-1 border-2 border-[#0A0A0A] font-mono text-xs font-bold uppercase transition-all cursor-pointer rounded-none ${
                    isActive
                      ? "bg-[#E3000F] text-white shadow-[2px_2px_0px_#0A0A0A]"
                      : "bg-white text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white shadow-[2px_2px_0px_#0A0A0A]"
                  }`}
                >
                  {step.id} · {step.title.split(" ")[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Blueprint grid + SVG line-art tracks */}
        <div ref={gridRef} className="relative">
          {/* Desktop horizontal SVG blueprint connector (lg+) */}
          <div className="hidden lg:block relative mb-6" aria-hidden="true">
            <svg
              viewBox="0 0 1200 32"
              preserveAspectRatio="none"
              className="w-full h-8 block"
            >
              {/* Base dashed track */}
              <path
                d="M 150 16 L 1050 16"
                fill="none"
                stroke="#0A0A0A"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              {/* Animated red progress stroke */}
              <path
                ref={desktopProgressRef}
                d="M 150 16 L 1050 16"
                fill="none"
                stroke="#E3000F"
                strokeWidth="3.5"
                strokeLinecap="square"
              />
            </svg>

            {/* 4 crisp Neo-Brutalist square junction nodes aligned over the 4 columns */}
            <div className="grid grid-cols-4 gap-6 absolute inset-0 pointer-events-none">
              {WORKFLOW_STEPS.map((step, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <div key={step.id} className="flex items-center justify-center">
                    <div
                      className={`w-5 h-5 border-2 border-[#0A0A0A] rounded-none transition-colors duration-150 flex items-center justify-center ${
                        isActive ? "bg-[#E3000F]" : "bg-white"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 block ${
                          isActive ? "bg-white" : "bg-[#0A0A0A]"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile / Tablet vertical SVG blueprint connector (< lg) */}
          <div
            className="lg:hidden absolute left-0 top-0 bottom-0 w-7 pointer-events-none"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 28 1000"
              preserveAspectRatio="none"
              className="w-full h-full block"
            >
              {/* Base dashed vertical track */}
              <path
                d="M 14 24 L 14 976"
                fill="none"
                stroke="#0A0A0A"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              {/* Animated red vertical progress stroke */}
              <path
                ref={mobileProgressRef}
                d="M 14 24 L 14 976"
                fill="none"
                stroke="#E3000F"
                strokeWidth="3.5"
                strokeLinecap="square"
              />
            </svg>
          </div>

          {/* 4-Stage Sequential Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 pl-9 lg:pl-0">
            {WORKFLOW_STEPS.map((step, idx) => {
              const isActive = activeIndex === idx;
              return (
                <div key={step.id} className="relative workflow-step flex">
                  {/* Mobile vertical node indicator */}
                  <span
                    aria-hidden="true"
                    className={`lg:hidden absolute -left-[29px] top-6 w-4 h-4 border-2 border-[#0A0A0A] rounded-none transition-colors ${
                      isActive ? "bg-[#E3000F]" : "bg-white"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-expanded={isActive}
                    className={`group w-full text-left border-2 bg-white p-5 rounded-none transition-all duration-150 flex flex-col justify-between cursor-pointer ${
                      isActive
                        ? "border-[#E3000F] shadow-[6px_6px_0px_#0A0A0A] -translate-x-0.5 -translate-y-0.5"
                        : "border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] hover:border-[#E3000F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#0A0A0A]"
                    }`}
                  >
                    <div>
                      {/* Top badge row */}
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span
                          className={`inline-flex items-center justify-center px-2.5 py-1 border-2 border-[#0A0A0A] font-mono text-sm font-black transition-colors ${
                            isActive
                              ? "bg-[#E3000F] text-white"
                              : "bg-[#FFF5F5] text-[#0A0A0A] group-hover:bg-[#E3000F] group-hover:text-white"
                          }`}
                        >
                          {step.id}
                        </span>
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                          {step.phase}
                        </span>
                      </div>

                      {/* Title & Summary */}
                      <h3 className="font-black uppercase text-lg text-[#0A0A0A] leading-snug mb-2">
                        {step.title}
                      </h3>
                      <p className="text-[#3a3a3a] text-sm font-medium leading-relaxed mb-4">
                        {step.summary}
                      </p>

                      {/* Stack Badges */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {step.stack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 border border-[#0A0A0A] bg-[#FFF5F5] font-mono text-[11px] font-bold text-[#0A0A0A]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Compact Production Proof Callout */}
                    <div
                      className={`mt-auto border-t-2 border-[#0A0A0A] pt-3 transition-colors ${
                        isActive ? "opacity-100" : "opacity-85"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#E3000F]">
                          ■ {step.proofLabel}
                        </span>
                        <span className="font-mono text-[10px] font-bold uppercase text-[#0A0A0A]">
                          {isActive ? "ACTIVE" : "INSPECT →"}
                        </span>
                      </div>
                      {isActive && (
                        <p className="text-xs font-medium text-[#0A0A0A] bg-[#FFF5F5] border-2 border-[#0A0A0A] p-2.5 shadow-[2px_2px_0px_#0A0A0A] leading-relaxed">
                          {step.proof}
                        </p>
                      )}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
