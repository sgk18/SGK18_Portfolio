"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/utils/motion";
import { loadArt, Scene, sceneSize, type TimeOfDay } from "./drawScene";

const FRAME_MS = 1000 / 30;

/** The animated landscape behind the first and last screens. Decorative. */
export default function PixelScene({ time }: { time: TimeOfDay }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !ctx) return;

    const still = prefersReducedMotion();
    let size = sceneSize(box.clientWidth, box.clientHeight);
    let raf = 0;
    let lastFrame = 0;
    let visible = false;
    let disposed = false;

    const paint = (ms: number) => {
      sceneRef.current?.draw(ms / 1000);
    };
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (ms - lastFrame < FRAME_MS - 2) return;
      lastFrame = ms;
      paint(ms);
    };
    const update = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (!sceneRef.current || disposed) return;
      if (still) paint(4000);
      else if (visible) raf = requestAnimationFrame(loop);
    };
    const fit = () => {
      size = sceneSize(box.clientWidth, box.clientHeight);
      canvas.width = size.width;
      canvas.height = size.height;
      canvas.style.width = `${size.width * size.scale}px`;
      canvas.style.height = `${size.height * size.scale}px`;
      sceneRef.current?.resize(size);
      if (sceneRef.current) paint(still ? 4000 : performance.now());
    };
    const resizer = new ResizeObserver(fit);
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    fit();
    loadArt(time)
      .then((art) => {
        if (disposed) return;
        sceneRef.current = new Scene(ctx, art, time, size);
        fit();
        update();
      })
      .catch(() => {});
    resizer.observe(box);
    watcher.observe(box);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizer.disconnect();
      watcher.disconnect();
      sceneRef.current = null;
    };
  }, [time]);

  return (
    <div className={`absolute inset-0 overflow-hidden ${time === "day" ? "scene-day" : "scene-dusk"}`}>
      <canvas ref={canvasRef} aria-hidden="true" className="pixelated max-w-none" />
    </div>
  );
}
