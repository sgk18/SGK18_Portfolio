import Link from "next/link";
import { achievements, activities, certifications, jobs, skillCategories } from "@/data/profile";
import { projects } from "@/data/projects";
import { publicationsData } from "@/data/publications";
import type { ZoneId } from "./zones";

const link =
  "inline-block border-2 border-[#40e0ff] px-3 py-2 font-mono text-xs font-bold uppercase text-[#40e0ff] hover:bg-[#40e0ff] hover:text-[#0b0c1d]";
const primary =
  "inline-block border-2 border-[#E3000F] bg-[#E3000F] px-3 py-2 font-mono text-xs font-bold uppercase text-white hover:bg-[#ff1a1a]";

function Heading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <header className="mb-3">
      <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#ff48b0]">{kicker}</p>
      <h2 className="text-xl font-black uppercase leading-tight text-white md:text-2xl">{title}</h2>
    </header>
  );
}

function List({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span aria-hidden="true" className="text-[#E3000F]">■</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Body({ id, collected }: { id: ZoneId; collected?: string }) {
  switch (id) {
    case "start":
      return (
        <>
          <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-[#ff48b0]">
            Open to internships Mar–May 2027 · Bengaluru, India
          </p>
          <h1 className="mb-2 text-2xl font-black uppercase text-white md:text-3xl">Suryachalam V M</h1>
          <p className="mb-4">
            Full-stack and product engineer. Previously shipped production features at SOCIO. Scroll to fly
            through the city.
          </p>
          <div className="flex flex-wrap gap-2">
            <a className={primary} href="/resume.pdf" target="_blank" rel="noopener noreferrer">Resume</a>
            <Link className={link} href="/">Classic view</Link>
          </div>
        </>
      );
    case "about":
      return (
        <>
          <Heading kicker="Home desk" title="About me" />
          <p className="mb-3">
            I ship web and mobile products end to end. At SOCIO, CHRIST University&apos;s campus event platform,
            I was the lead contributor on the mobile app (489 commits) and built offline QR check-in, push
            notifications and Google Wallet passes.
          </p>
          <p>I&apos;m pursuing a BSc in Computer Science and Mathematics at CHRIST, Bengaluru.</p>
        </>
      );
    case "skills":
      return (
        <>
          <Heading kicker="Skill lab" title="Tech stack" />
          {collected && <p className="mb-3 font-mono text-xs font-bold text-[#ffc45c]">Chips collected {collected}</p>}
          {skillCategories.map((category) => (
            <div key={category.title} className="mb-3">
              <h3 className="mb-1 font-mono text-[11px] font-bold uppercase text-[#40e0ff]">{category.title}</h3>
              <p>{category.skills.map((s) => s.name).join(" · ")}</p>
            </div>
          ))}
        </>
      );
    case "work":
      return (
        <>
          <Heading kicker="Work street" title="Experience and leadership" />
          {jobs.map((job) => (
            <div key={job.company} className="mb-4">
              <h3 className="font-black text-white">{job.title}</h3>
              <p className="mb-1 font-mono text-[11px] text-[#ffc45c]">{job.company} · {job.dates}</p>
              <List items={job.achievements} />
            </div>
          ))}
          {activities.map((item) => (
            <details key={item.title} className="mb-2 border-l-2 border-[#40e0ff] pl-3">
              <summary className="cursor-pointer font-bold text-white">
                {item.title} <span className="font-mono text-[11px] text-[#ffc45c]">{item.date}</span>
              </summary>
              <p className="my-1 font-mono text-[11px]">{item.org}</p>
              <List items={item.points} />
            </details>
          ))}
        </>
      );
    case "projects":
      return (
        <>
          <Heading kicker="Project district" title="Featured projects" />
          {projects.filter((p) => p.featured).map((project) => (
            <div key={project.id} className="mb-3 border-2 border-[#32345c] p-3">
              <h3 className="font-black text-white">{project.title}</h3>
              <p className="my-1 line-clamp-2 text-[13px]">{project.description}</p>
              <p className="flex flex-wrap gap-3 font-mono text-[11px] font-bold uppercase text-[#40e0ff]">
                {project.hasCaseStudy && <Link href={`/projects/${project.id}`}>Case study</Link>}
                {project.live.startsWith("http") && project.live !== project.github && (
                  <a href={project.live} target="_blank" rel="noopener noreferrer">Live</a>
                )}
                <a href={project.github} target="_blank" rel="noopener noreferrer">Code</a>
              </p>
            </div>
          ))}
          <Link className={link} href="/projects">All projects</Link>
        </>
      );
    case "research":
      return (
        <>
          <Heading kicker="Research library" title="Publication" />
          {publicationsData.map((paper) => (
            <div key={paper.id}>
              <h3 className="mb-1 font-black text-white">{paper.title}</h3>
              <p className="mb-2 font-mono text-[11px] text-[#ffc45c]">{paper.role} · {paper.venue}</p>
              <p className="mb-3">{paper.oneLineSummary}</p>
              <Link className={link} href={`/projects/${paper.caseStudySlug}`}>Read the case study</Link>
            </div>
          ))}
        </>
      );
    case "trophies":
      return (
        <>
          <Heading kicker="Trophy hall" title="Awards and certificates" />
          <List items={achievements} />
          <h3 className="mb-1 mt-4 font-mono text-[11px] font-bold uppercase text-[#40e0ff]">Certificates</h3>
          <List items={certifications.map((c) => `${c.name} (${c.issuer})`)} />
        </>
      );
    case "contact":
      return (
        <>
          <Heading kicker="Signal tower" title="Get in touch" />
          <p className="mb-4">
            Open to internships (Mar–May 2027), freelance projects and collaborations.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link className={primary} href="/#contact">Send a message</Link>
            <a className={link} href="mailto:suryachalam18@gmail.com">Email</a>
            <a className={link} href="https://linkedin.com/in/suryachalam" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className={link} href="https://github.com/sgk18" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a className={link} href="/resume.pdf" target="_blank" rel="noopener noreferrer">Resume</a>
          </div>
        </>
      );
  }
}

export default function ZonePanel({ id, collected }: { id: ZoneId; collected?: string }) {
  return (
    <div className="text-sm font-medium leading-relaxed text-[#c9cbe6]">
      <Body id={id} collected={collected} />
    </div>
  );
}
