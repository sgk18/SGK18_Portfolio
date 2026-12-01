"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createTimer, type Timer } from "animejs";
import { gsap, prefersReducedMotion } from "@/lib/utils/motion";

const BOOT_SESSION_KEY = "sgk18_booted";
const BOOT_DURATION_MS = 650;
const EXIT_DURATION_SEC = 0.42;

function hasBootedInSession(): boolean {
  try {
    return sessionStorage.getItem(BOOT_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function markSessionBooted(): void {
  try {
    sessionStorage.setItem(BOOT_SESSION_KEY, "1");
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export default function IntroLoader() {
  const [visible, setVisible] = useState(true);

  const curtainRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<Timer | null>(null);
  const exitTweenRef = useRef<gsap.core.Tween | null>(null);
  const dismissedRef = useRef(false);

  const runExit = useCallback((completeProgress: boolean) => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;

    timerRef.current?.cancel();
    timerRef.current = null;
    markSessionBooted();

    const el = curtainRef.current;
    if (!el || prefersReducedMotion()) {
      setVisible(false);
      return;
    }

    if (completeProgress) {
      if (percentRef.current) percentRef.current.textContent = "100%";
      if (barRef.current) barRef.current.style.transform = "scaleX(1)";
    }

    el.classList.remove("pointer-events-auto");
    el.classList.add("pointer-events-none");
    exitTweenRef.current?.kill();
    exitTweenRef.current = gsap.to(el, {
      yPercent: -100,
      duration: EXIT_DURATION_SEC,
      ease: "power3.inOut",
      onComplete: () => {
        setVisible(false);
      },
    });
  }, []);

  useLayoutEffect(() => {
    const el = curtainRef.current;
    if (!el) return;

    if (prefersReducedMotion() || hasBootedInSession()) {
      el.style.display = "none";
      const rafId = requestAnimationFrame(() => setVisible(false));
      return () => cancelAnimationFrame(rafId);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (prefersReducedMotion() || hasBootedInSession()) return;

    dismissedRef.current = false;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        runExit(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    timerRef.current = createTimer({
      duration: BOOT_DURATION_MS,
      onUpdate: (self) => {
        const progress = Math.min(1, Math.max(0, self.progress));
        if (percentRef.current) {
          const pct = Math.round(progress * 100);
          percentRef.current.textContent = `${String(pct).padStart(2, "0")}%`;
        }
        if (barRef.current) {
          barRef.current.style.transform = `scaleX(${progress})`;
        }
      },
      onComplete: () => {
        runExit(true);
      },
    });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      timerRef.current?.cancel();
      timerRef.current = null;
      exitTweenRef.current?.kill();
      exitTweenRef.current = null;
    };
  }, [visible, runExit]);

  if (!visible) return null;

  return (
    <>
      <noscript>
        <style>{`#sgk18-intro-loader { display: none !important; }`}</style>
      </noscript>
      <div
        id="sgk18-intro-loader"
        ref={curtainRef}
        suppressHydrationWarning
        role="dialog"
        aria-modal="true"
        aria-label="Portfolio Boot Sequence"
        className="fixed inset-0 z-[100] bg-[#0A0A0A] text-white flex flex-col justify-between p-6 sm:p-10 select-none motion-reduce:hidden pointer-events-auto"
      >
        {/* Top System Header */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-white/20 pb-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-block w-3 h-3 bg-[#E3000F] shrink-0"
            />
            <span className="font-mono text-xs sm:text-sm uppercase tracking-[0.2em] text-white">
              SGK18 // PORTFOLIO SYSTEMS
            </span>
          </div>

          <button
            type="button"
            onClick={() => runExit(false)}
            className="border-2 border-white bg-[#0A0A0A] text-white hover:bg-[#E3000F] hover:border-[#E3000F] px-3 py-1 font-mono text-xs uppercase tracking-widest rounded-none transition-colors cursor-pointer"
          >
            Skip <span className="hidden sm:inline text-white/60">[ESC]</span>
          </button>
        </div>

        {/* Center Monolith Mark */}
        <div className="my-auto flex flex-col gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/60">
            BOOT_SEQUENCE // INITIALIZING MODULES
          </p>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-heading text-3xl sm:text-5xl font-black uppercase tracking-tighter text-white">
              SURYA<span className="text-[#E3000F]">.</span>SYS
            </h2>
            <span
              ref={percentRef}
              className="font-mono text-4xl sm:text-6xl font-bold tabular-nums tracking-tighter text-white"
            >
              00%
            </span>
          </div>
        </div>

        {/* Bottom Progress Track */}
        <div className="flex flex-col gap-2">
          <div
            aria-hidden="true"
            className="w-full h-4 border-2 border-white bg-[#0A0A0A] p-0.5"
          >
            <div
              ref={barRef}
              className="h-full w-full bg-[#E3000F] origin-left will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-white/60">
            <span>STATUS: READY</span>
            <span>RENDER // NEO-BRUTALIST</span>
          </div>
        </div>
      </div>
    </>
  );
}
