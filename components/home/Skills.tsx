import { skillCategories } from "@/data/profile";
import IconPlayer from "./IconPlayer";
import Reveal from "./Reveal";
import { Section, Title } from "./ui";

export default function Skills() {
  return (
    <Section id="skills">
      <Reveal><Title>What I use</Title></Reveal>
      <IconPlayer className="grid gap-10 lg:grid-cols-2">
        {skillCategories.map((category) => (
          <Reveal key={category.title}>
            <h3 className="mb-3 font-pixel text-3xl">{category.title}</h3>
            <ul className="grid grid-cols-3 gap-1 min-[460px]:grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5">
              {category.skills.map((skill) => (
                <li key={skill.name} className="group px-box px-thin flex flex-col items-center gap-2 bg-card px-1 pb-2.5 pt-3 text-center hover:bg-petal">
                  <span aria-hidden="true" className="relative block size-20 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a sprite sheet, moved by IconPlayer */}
                    <img src={skill.sprite} alt="" width={3840} height={80} loading="lazy" decoding="async" className="sheet pixelated" />
                  </span>
                  <span className="text-xs font-medium leading-tight">{skill.name}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </IconPlayer>
    </Section>
  );
}
