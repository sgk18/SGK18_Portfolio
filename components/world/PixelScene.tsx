"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/utils/motion";
import {
  CLOUDS, cloudPath, EDGE, loadArt, MovingLayer, paintEdge, paintLand, paintSky, sceneSize, type Art, type TimeOfDay,
} from "./drawScene";

/** Skips frames on very fast screens. 60 to 100 a second looks the same and costs less. */
const MIN_FRAME_MS = 9.5;
const STILL_AT = 4;

/** The animated landscape behind the first and last screens. Decorative. */
export default function PixelScene({ time }: { time: TimeOfDay }) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const [sky, land, front, edge] = [...box.querySelectorAll("canvas")];
    const clouds = [...box.querySelectorAll<HTMLElement>("[data-cloud]")];
    const still = prefersReducedMotion();

    let art: Art | null = null;
    let moving: MovingLayer | null = null;
    let drifts: Animation[] = [];
    let raf = 0;
    let lastFrame = 0;
    let visible = false;
    let disposed = false;
    let fitted = "";

    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (ms - lastFrame < MIN_FRAME_MS) return;
      lastFrame = ms;
      moving?.draw(ms / 1000);
    };

    const update = () => {
      cancelAnimationFrame(raf);
      const play = visible && !still && !disposed;
      drifts.forEach((drift) => (play ? drift.play() : drift.pause()));
      if (play && moving) raf = requestAnimationFrame(loop);
    };

    const fit = () => {
      if (!art) return;
      const size = sceneSize(box.clientWidth, box.clientHeight, window.devicePixelRatio);
      const key = JSON.stringify(size);
      if (key === fitted) return;
      fitted = key;

      const { width, height, scale, detail, movingTop } = size;
      const place = (canvas: HTMLCanvasElement, y: number, rows: number, density = 1) => {
        canvas.width = width * density;
        canvas.height = rows * density;
        canvas.style.cssText = `top:${y * scale}px;width:${width * scale}px;height:${rows * scale}px`;
        return canvas.getContext("2d");
      };
      const skyCtx = place(sky, 0, height);
      const landCtx = place(land, 0, height);
      const frontCtx = place(front, movingTop, height - movingTop, detail);
      const edgeCtx = place(edge, time === "day" ? height - EDGE : 0, EDGE);
      if (!skyCtx || !landCtx || !frontCtx || !edgeCtx) return;
      paintSky(skyCtx, art, time, size);
      paintLand(landCtx, art, time, size);
      paintEdge(edgeCtx, time, size);

      if (moving) moving.size = size;
      else moving = new MovingLayer(frontCtx, art, time, size);
      moving.draw(still ? STILL_AT : performance.now() / 1000);

      const path = cloudPath(size);
      drifts.forEach((drift) => drift.cancel());
      drifts = clouds.map((cloud, i) => {
        const { width: w, height: h, y, start, speed } = CLOUDS[i];
        cloud.style.cssText = `width:${w * scale}px;height:${h * scale}px;top:${(path.top + y) * scale}px;background-image:url(/world/${time}-${CLOUDS[i].file}.png)`;
        const duration = (path.length / speed) * 1000;
        const drift = cloud.animate(
          [{ transform: `translate3d(${path.from * scale}px,0,0)` }, { transform: `translate3d(${path.to * scale}px,0,0)` }],
          { duration, iterations: Infinity },
        );
        drift.currentTime = start * duration;
        return drift;
      });
      update();
    };

    const resizer = new ResizeObserver(fit);
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    loadArt(time)
      .then((loaded) => {
        if (disposed) return;
        art = loaded;
        fit();
      })
      .catch(() => {});
    resizer.observe(box);
    watcher.observe(box);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      drifts.forEach((drift) => drift.cancel());
      resizer.disconnect();
      watcher.disconnect();
    };
  }, [time]);

  return (
    <div ref={boxRef} aria-hidden="true" className={`scene absolute inset-0 overflow-hidden ${time === "day" ? "scene-day" : "scene-dusk"}`}>
      <canvas />
      {CLOUDS.map(({ file }) => <div key={file} data-cloud="" />)}
      <canvas />
      <canvas />
      <canvas />
    </div>
  );
}
