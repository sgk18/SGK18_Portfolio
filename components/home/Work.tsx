import Image from "next/image";
import Reveal from "./Reveal";
import StudyLink from "./StudyLink";
import { Section, Stat, Title, Window } from "./ui";

export default function Work() {
  return (
    <Section id="work">
      <Reveal>
        <Title note="CHRIST University's campus event platform. I was a product engineering intern there from April to June 2026.">
          What I shipped at SOCIO
        </Title>
      </Reveal>
      <Reveal stagger className="grid gap-12 md:grid-cols-2 md:gap-8">
        <article>
          <Window name="SOCIO Mobile">
            <div className="absolute inset-0 bg-[#8cc7f1]">
              <Image src="/world/day-cloud-0.png" alt="" width={300} height={104} unoptimized className="pixelated absolute -left-10 top-6" />
              <Image src="/world/day-cloud-1.png" alt="" width={192} height={68} unoptimized className="pixelated absolute -right-6 top-24" />
              <div className="px-box absolute left-1/2 top-[9%] w-[54%] -translate-x-1/2 bg-ink p-1.5">
                <Image src="/shots/sociomobile.webp" alt="SOCIO mobile app home screen with a featured campus event and quick actions" width={500} height={520} sizes="(max-width: 768px) 54vw, 300px" />
              </div>
            </div>
          </Window>
          <ul className="mt-5 flex flex-wrap gap-1">
            <Stat value="489" label="commits" />
            <Stat value="90%" label="of the repository" />
            <Stat value="22" label="routes" />
          </ul>
          <h3 className="mt-4 font-pixel text-4xl sm:text-5xl">SOCIO Mobile</h3>
          <p className="mt-2 max-w-lg text-lg text-soft">
            Android app and PWA. Event staff scan QR tickets even with no signal, and the check-ins sync later. I led it from the
            first commit.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            <a className="link" href="https://app.withsocio.com" target="_blank" rel="noopener noreferrer">Open the app</a>
            <StudyLink id="socio-mobile" />
          </p>
        </article>
        <article>
          <Window name="SOCIO website">
            <div className="absolute inset-0 flex items-center justify-center bg-white">
              <Image src="/socio.png" alt="SOCIO logo" width={319} height={94} className="w-[56%]" />
            </div>
          </Window>
          <ul className="mt-5 flex flex-wrap gap-1">
            <Stat value="190" label="commits" />
            <Stat value="Web and Android" label="push notifications" />
          </ul>
          <h3 className="mt-4 font-pixel text-4xl sm:text-5xl">SOCIO website</h3>
          <p className="mt-2 max-w-lg text-lg text-soft">
            Google Wallet passes, a redesigned event pass, a role-based catering dashboard, spreadsheet exports and an AI
            assistant on the main platform.
          </p>
          <p className="mt-4"><StudyLink id="socio-website" /></p>
        </article>
      </Reveal>
    </Section>
  );
}
