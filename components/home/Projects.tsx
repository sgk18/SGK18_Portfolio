import Image from "next/image";
import Link from "next/link";
import { projects } from "@/data/projects";
import Reveal from "./Reveal";
import StudyLink from "./StudyLink";
import { Section, Title } from "./ui";

const PICKS: { id: string; name: string; text: string }[] = [
  { id: "labyrinth-portal", name: "Labyrinth", text: "Site and admin tools for our CS club, with a form builder and applicant reviews." },
  { id: "notenova", name: "NoteNova", text: "Students share notes and message each other in real time." },
  { id: "facultyapp", name: "FacultyApp", text: "Flutter app and web portal for college staff workflows." },
  { id: "atlas-portfolio", name: "This site", text: "The portfolio you're on, plus Atlas, the private career dashboard behind it." },
  { id: "cpp", name: "Centre for Peace Praxis", text: "Official site for a university peace research centre." },
  { id: "techleons", name: "Techleons", text: "Stranger Things themed landing page for a tech event." },
];

export default function Projects() {
  return (
    <Section id="projects">
      <Reveal>
        <Title note="Club platforms, college tools and a few experiments.">More things I&apos;ve built</Title>
      </Reveal>
      <Reveal stagger className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {PICKS.map((pick) => {
          const project = projects.find((p) => p.id === pick.id);
          if (!project) return null;
          return (
            <article key={pick.id} className="group">
              {/* Game cartridge */}
              <div className="px-box bg-ink px-4 pb-5 pt-3 transition-transform duration-150 ease-[steps(3)] group-hover:-translate-y-2">
                <div aria-hidden="true" className="mx-auto mb-3 flex w-3/5 flex-col gap-1">
                  <i className="h-1 bg-[#4c4270]" /><i className="h-1 bg-[#4c4270]" /><i className="h-1 bg-[#4c4270]" />
                </div>
                <div className={`relative aspect-[2/1] overflow-hidden ${project.imageBg ?? "bg-white"}`}>
                  {project.image && (
                    <Image
                      src={project.image}
                      alt={`${pick.name} preview`}
                      fill
                      sizes="(max-width: 640px) 90vw, 340px"
                      unoptimized={project.image.endsWith(".ico")}
                      className={project.imageFit === "contain" ? "object-contain p-8" : "object-cover object-top"}
                    />
                  )}
                </div>
              </div>
              <h3 className="mt-4 font-pixel text-4xl">{pick.name}</h3>
              <p className="mt-1 text-soft">{pick.text}</p>
              <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                {project.hasCaseStudy && <StudyLink id={project.id}>Case study</StudyLink>}
                {project.live.startsWith("http") && project.live !== project.github && pick.id !== "atlas-portfolio" && (
                  <a className="link" href={project.live} target="_blank" rel="noopener noreferrer" aria-label={`${pick.name} live site`}>Live site</a>
                )}
                <a className="link" href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${pick.name} code on GitHub`}>Code</a>
              </p>
            </article>
          );
        })}
      </Reveal>
      <p className="mt-12"><Link href="/projects" className="px-btn">All {projects.length} projects</Link></p>
    </Section>
  );
}
