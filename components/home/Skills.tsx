import { skillCategories } from "@/data/profile";
import Reveal from "./Reveal";
import { Section, Title } from "./ui";

export default function Skills() {
  return (
    <Section id="skills">
      <Reveal><Title>What I use</Title></Reveal>
      <div className="grid gap-10 lg:grid-cols-2">
        {skillCategories.map((category) => (
          <Reveal key={category.title}>
            <h3 className="mb-3 font-pixel text-3xl">{category.title}</h3>
            <ul className="grid grid-cols-3 gap-1 min-[460px]:grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5">
              {category.skills.map((skill, i) => (
                <li key={skill.name} className="group px-box px-thin flex flex-col items-center gap-2 bg-card px-1 pb-2.5 pt-3 text-center hover:bg-petal">
                  <span aria-hidden="true" className="relative block size-20 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a 16-frame sprite sheet, moved by CSS */}
                    <img src={skill.sprite} alt="" width={1280} height={80} loading="lazy" className="sheet pixelated" style={{ "--i": i } as React.CSSProperties} />
                  </span>
                  <span className="text-xs font-medium leading-tight">{skill.name}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
