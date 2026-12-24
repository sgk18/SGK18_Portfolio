"use client";

import PixelScene from "@/components/world/PixelScene";
import { trackResumeDownload } from "@/lib/analytics/track";

export default function Hero() {
  return (
    <section id="top" className="relative min-h-[max(100svh,620px)] overflow-hidden">
      <PixelScene time="day" />
      <div className="relative mx-auto max-w-6xl px-5 pt-28 sm:px-8 md:pt-28">
        <h1 className="font-pixel text-[clamp(4.6rem,11vw,8.75rem)] leading-[0.8] text-ink">
          Hi, I&apos;m{" "}
          <br />
          Surya.
        </h1>
        <p className="mt-5 max-w-[25rem] text-lg font-medium leading-snug text-ink md:text-xl">
          I build web and mobile products end to end, from Bengaluru. Most recently SOCIO, the event platform at
          CHRIST University.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <a href="#work" className="px-btn px-btn-main">See my work</a>
          <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" onClick={trackResumeDownload} className="px-btn">
            Resume
          </a>
        </div>
      </div>
    </section>
  );
}
