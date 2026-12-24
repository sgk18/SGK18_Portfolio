import Image from "next/image";
import { achievements, certifications } from "@/data/profile";
import GitHubNow from "./GitHubNow";
import Reveal from "./Reveal";
import { Section, Title } from "./ui";

const NOW = [
  "Looking for an internship from March to May 2027",
  "Contributing to open source through Social Winter of Code",
  "Leading DevZen, the developer wing of our CS club",
];

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden="true" className="mt-2 size-2 shrink-0 bg-bloom" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function About() {
  return (
    <Section id="about">
      <Reveal><Title>A bit about me</Title></Reveal>
      <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:gap-14">
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row md:flex-col">
            <div className="px-box relative aspect-square w-48 shrink-0 overflow-hidden bg-petal">
              <Image src="/surya.png" alt="Suryachalam V M" fill sizes="192px" className="object-cover" />
            </div>
            <div className="space-y-4 text-lg">
              <p className="font-medium">
                I&apos;m studying Computer Science and Mathematics at CHRIST (Deemed to be University), Bengaluru, and I like
                owning a product from the first commit to the day people use it.
              </p>
              <p className="text-soft">
                Outside of code I run workshops and help organise tech fests. My coursework covers algorithms, graph
                theory, linear algebra, discrete mathematics and databases.
              </p>
            </div>
          </div>
          <GitHubNow />
        </Reveal>
        <Reveal>
          <div className="px-box space-y-6 bg-card p-5 sm:p-7">
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-pixel text-3xl">
                <span aria-hidden="true" className="blink size-3 bg-leaf" /> Right now
              </h3>
              <Bullets items={NOW} />
            </div>
            <div className="border-t-[3px] border-ink pt-5">
              <h3 className="mb-3 font-pixel text-3xl">Awards and milestones</h3>
              <Bullets items={achievements} />
            </div>
            <details className="border-t-[3px] border-ink pt-5">
              <summary className="cursor-pointer font-pixel text-3xl">Certificates ({certifications.length})</summary>
              <ul className="mt-3 space-y-3">
                {certifications.map((c) => (
                  <li key={c.name}>
                    <b>{c.name}</b>, {c.issuer}
                    <span className="block text-sm text-soft">{c.details}</span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
