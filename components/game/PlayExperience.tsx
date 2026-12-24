"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ScrollTrigger, prefersReducedMotion } from "@/lib/utils/motion";
import { smoothScrollTo } from "@/lib/utils/smoothScroll";
import type { GameHandle } from "./createGame";
import ProgressBar from "./ProgressBar";
import ZonePanel from "./ZonePanel";
import { zones } from "./zones";

/** "text" is the plain version: server render, reduced motion, no WebGL or a load failure. */
type Mode = "text" | "game";

function hasWebGL() {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
}

function StackedView() {
  return (
    <main className="min-h-screen bg-[#090a1c] px-4 py-8">
      <div className="mx-auto max-w-2xl space-y-8">
        <Link href="/" className="font-mono text-xs font-bold uppercase text-[#40e0ff]">← Classic view</Link>
        {zones.map((zone) => (
          <section key={zone.id} aria-label={zone.label} className="border-2 border-[#32345c] bg-[#0b0c1d] p-5">
            <div
              aria-hidden="true"
              className="mx-auto mb-4 h-[150px] w-[160px] [image-rendering:pixelated]"
              style={{ backgroundImage: `url(/game/prop-${zone.props[0]}.png)`, backgroundPosition: "-160px 0" }}
            />
            <ZonePanel id={zone.id} />
          </section>
        ))}
      </div>
    </main>
  );
}

export default function PlayExperience() {
  const [mode, setMode] = useState<Mode>("text");
  const [active, setActive] = useState(0);
  const [collected, setCollected] = useState<string>();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const choose = () => setMode(prefersReducedMotion() || !hasWebGL() ? "text" : "game");
    choose();
    query.addEventListener("change", choose);
    return () => query.removeEventListener("change", choose);
  }, []);

  useEffect(() => {
    if (mode !== "game" || !trackRef.current || !stageRef.current) return;
    let game: GameHandle | undefined;
    let cancelled = false;

    const trigger = ScrollTrigger.create({
      trigger: trackRef.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => game?.setProgress(self.progress),
      onRefresh: (self) => game?.setProgress(self.progress),
    });

    import("./createGame")
      .then(({ createGame }) => {
        if (cancelled || !stageRef.current) return;
        game = createGame(stageRef.current, {
          progress: () => trigger.progress,
          onZone: setActive,
          onCollect: (count, total) => setCollected(`${count} / ${total}`),
          onError: () => setMode("text"),
        });
      })
      .catch((err) => {
        console.error("Game failed to start:", err);
        setMode("text");
      });

    return () => {
      cancelled = true;
      trigger.kill();
      game?.destroy();
    };
  }, [mode]);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [active]);

  if (mode === "text") return <StackedView />;

  const jump = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const distance = track.offsetHeight - window.innerHeight;
    smoothScrollTo(track.offsetTop + (distance * index) / (zones.length - 1));
  };

  return (
    <main ref={trackRef} className="relative bg-[#090a1c]" style={{ height: `${zones.length * 100}vh` }}>
      <div className="fixed inset-0 h-[100dvh] overflow-hidden">
        <div ref={stageRef} aria-hidden="true" className="absolute inset-0" />

        <div className="pointer-events-none absolute inset-0 flex flex-col">
          <div className="flex justify-between p-3">
            <span className="border-2 border-[#32345c] bg-[#0b0c1d] px-2 py-1 font-mono text-[11px] font-bold uppercase text-[#ffc45c]">
              Scroll to fly
            </span>
            <Link
              href="/"
              className="pointer-events-auto border-2 border-[#40e0ff] bg-[#0b0c1d] px-2 py-1 font-mono text-[11px] font-bold uppercase text-[#40e0ff]"
            >
              Classic view
            </Link>
          </div>

          {/* Phones: bottom sheet. Larger screens: column on the right. */}
          <div className="flex min-h-0 flex-1 items-end md:items-start md:justify-end md:px-6 md:pb-4">
            <section
              ref={panelRef}
              aria-live="polite"
              aria-label={zones[active].label}
              className="pointer-events-auto max-h-[48dvh] w-full overflow-y-auto border-t-2 border-[#40e0ff] bg-[#0b0c1d]/95 p-4 md:max-h-full md:w-[min(420px,40vw)] md:border-2 md:p-5"
            >
              <ZonePanel id={zones[active].id} collected={collected} />
            </section>
          </div>

          <ProgressBar active={active} onJump={jump} />
        </div>
      </div>
    </main>
  );
}
