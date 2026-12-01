"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/utils/motion";

const STRIP_ITEMS = [
  "FULL-STACK SYSTEMS",
  "VALKEY CACHING",
  "OFFLINE-FIRST INDEXEDDB",
  "CAPACITOR NATIVE ANDROID",
  "ICSDI 2026 PRESENTER",
  "NEXT.JS & POSTGRESQL",
  "WEB PUSH / FCM",
] as const;

export default function KineticStrip() {
  const stripRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isHoveredRef = useRef(false);
  const isInViewRef = useRef(true);

  useGSAP(
    () => {
      const strip = stripRef.current;
      const track = trackRef.current;
      if (!strip || !track) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tween = gsap.to(track, {
          xPercent: -50,
          repeat: -1,
          ease: "none",
          duration: 28,
        });
        tweenRef.current = tween;

        const syncPlayback = () => {
          if (isInViewRef.current && !isHoveredRef.current) {
            tween.play();
          } else {
            tween.pause();
          }
        };

        const st = ScrollTrigger.create({
          trigger: strip,
          start: "top bottom",
          end: "bottom top",
          onEnter: () => {
            isInViewRef.current = true;
            syncPlayback();
          },
          onLeave: () => {
            isInViewRef.current = false;
            tween.pause();
          },
          onEnterBack: () => {
            isInViewRef.current = true;
            syncPlayback();
          },
          onLeaveBack: () => {
            isInViewRef.current = false;
            tween.pause();
          },
          onUpdate: (self) => {
            const velocityBoost = Math.min(Math.abs(self.getVelocity()) / 450, 2.5);
            const targetScale = 1 + velocityBoost;
            gsap.to(tween, {
              timeScale: targetScale,
              duration: 0.16,
              ease: "power2.out",
              overwrite: "auto",
              onComplete: () => {
                gsap.to(tween, {
                  timeScale: 1,
                  duration: 0.65,
                  ease: "power2.out",
                  overwrite: "auto",
                });
              },
            });
          },
        });

        isInViewRef.current = st.isActive;
        syncPlayback();

        return () => {
          tweenRef.current = null;
        };
      });
    },
    { scope: stripRef }
  );

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    tweenRef.current?.pause();
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    if (isInViewRef.current) {
      tweenRef.current?.play();
    }
  };

  return (
    <section
      ref={stripRef}
      aria-label="Core engineering stack and milestones"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="bg-[#0A0A0A] text-white border-b-2 border-[#0A0A0A] overflow-hidden py-3 select-none"
    >
      {/* Continuous kinetic ticker (hidden under prefers-reduced-motion: reduce) */}
      <div
        ref={trackRef}
        className="flex w-max items-center will-change-transform motion-reduce:hidden"
      >
        {[0, 1].map((copyIndex) => (
          <div
            key={copyIndex}
            aria-hidden={copyIndex === 1 ? true : undefined}
            className="flex shrink-0 items-center"
          >
            {STRIP_ITEMS.map((item) => (
              <div
                key={`${copyIndex}-${item}`}
                className="flex items-center gap-6 px-3"
              >
                <span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.18em] whitespace-nowrap text-white">
                  {item}
                </span>
                <span
                  aria-hidden="true"
                  className="inline-block w-2 h-2 bg-[#E3000F] shrink-0"
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Static centered badge strip when prefers-reduced-motion: reduce */}
      <ul className="hidden motion-reduce:flex flex-wrap items-center justify-center gap-2.5 px-6 max-w-7xl mx-auto">
        {STRIP_ITEMS.map((item) => (
          <li
            key={item}
            className="inline-flex items-center gap-2 border border-white/25 bg-white/5 px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white"
          >
            <span
              aria-hidden="true"
              className="inline-block w-1.5 h-1.5 bg-[#E3000F] shrink-0"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
