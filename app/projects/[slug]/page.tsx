import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, ExternalLink, Github } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import VisitTracker from "@/components/providers/VisitTracker";
import MermaidDiagram from "@/components/projects/MermaidDiagram";
import { caseStudies } from "@/data/caseStudies";

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

const studyIds = Object.keys(caseStudies);

export function generateStaticParams() {
  return studyIds.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudies[slug];
  if (!study) {
    return { title: "Case Study Not Found | Surya" };
  }
  return {
    title: `${study.title} | Suryachalam V M`,
    description: study.tagline,
  };
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const study = caseStudies[slug];

  if (!study) {
    notFound();
  }

  const currentIndex = studyIds.indexOf(slug);
  const prevSlug = currentIndex > 0 ? studyIds[currentIndex - 1] : null;
  const nextSlug =
    currentIndex >= 0 && currentIndex < studyIds.length - 1
      ? studyIds[currentIndex + 1]
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <VisitTracker />
      <Navbar />

      <main className="flex-1 pt-28 pb-20 px-6 md:px-12 lg:px-24">
        <article className="max-w-5xl mx-auto space-y-12">
          {/* Header */}
          <header className="px-box px-thin bg-petal p-6 sm:p-8 space-y-5">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-box px-thin bg-card px-3 py-1.5 font-pixel text-xl text-ink hover:bg-bloom hover:text-white transition-all"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>All Projects</span>
            </Link>

            <div className="space-y-3">
              <p className="font-pixel text-xl text-bloom">
                {study.role} · {study.period}
              </p>
              <h1 className="font-pixel text-4xl sm:text-6xl text-ink leading-tight">
                {study.title}
              </h1>
              <p className="text-base sm:text-lg font-medium text-soft leading-relaxed">
                {study.tagline}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {study.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 font-pixel text-xl bg-card text-ink px-box px-thin"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {study.links.map((link) => {
                const isGithub = link.label.toLowerCase().includes("github");
                return (
                  <a
                    key={link.url + link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 px-4 py-2 px-box px-thin font-pixel text-xl transition-all ${
                      isGithub
                        ? "bg-card text-ink"
                        : "bg-bloom text-white"
                    }`}
                  >
                    {isGithub ? <Github size={14} /> : <ExternalLink size={14} />}
                    <span>{link.label}</span>
                  </a>
                );
              })}
            </div>
          </header>

          {/* Problem / Motivation / Solution */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <section className="px-box px-thin bg-card p-6 space-y-3">
              <h2 className="font-pixel text-3xl text-bloom">
                The Problem
              </h2>
              <p className="text-sm font-medium text-soft leading-relaxed">
                {study.problem}
              </p>
            </section>

            <section className="px-box px-thin bg-card p-6 space-y-3">
              <h2 className="font-pixel text-3xl text-bloom">
                Motivation
              </h2>
              <p className="text-sm font-medium text-soft leading-relaxed">
                {study.motivation}
              </p>
            </section>

            <section className="px-box px-thin bg-card p-6 space-y-3">
              <h2 className="font-pixel text-3xl text-bloom">
                Solution
              </h2>
              <p className="text-sm font-medium text-soft leading-relaxed">
                {study.solution}
              </p>
            </section>
          </div>

          {/* Architecture */}
          <section className="space-y-4">
            <h2 className="font-pixel text-3xl text-bloom">
              System Architecture
            </h2>
            <MermaidDiagram chart={study.architecture} id={`page-arch-${study.id}`} />
          </section>

          {/* Database Design */}
          <section className="space-y-4">
            <h2 className="font-pixel text-3xl text-bloom">
              Database Design
            </h2>
            <MermaidDiagram chart={study.databaseDesign} id={`page-db-${study.id}`} />
          </section>

          {/* Technologies Used */}
          <section className="space-y-4">
            <h2 className="font-pixel text-3xl text-bloom">
              Technologies &amp; Rationale
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {study.technologiesUsed.map((tech) => (
                <div
                  key={tech.name}
                  className="px-box px-thin bg-petal p-5 space-y-1.5"
                >
                  <h3 className="font-pixel text-2xl text-ink">
                    {tech.name}
                  </h3>
                  <p className="text-sm font-medium text-soft leading-relaxed">
                    {tech.why}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Technical Challenges */}
          <section className="space-y-4">
            <h2 className="font-pixel text-3xl text-bloom">
              Technical Challenges
            </h2>
            <div className="space-y-4">
              {study.technicalChallenges.map((item, idx) => (
                <div
                  key={idx}
                  className="px-box px-thin bg-card p-6 space-y-2"
                >
                  <h3 className="font-pixel text-2xl text-ink">
                    {item.challenge}
                  </h3>
                  <p className="text-sm font-medium text-soft leading-relaxed">
                    {item.resolution}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Lessons Learned & Future Improvements */}
          <div className="grid md:grid-cols-2 gap-6">
            <section className="px-box px-thin bg-petal p-6 space-y-3">
              <h2 className="font-pixel text-3xl text-bloom">
                Lessons Learned
              </h2>
              <ul className="space-y-2.5 text-sm font-medium text-soft">
                {study.lessonsLearned.map((lesson, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <ChevronRight
                      size={15}
                      className="text-bloom shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{lesson}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="px-box px-thin bg-card p-6 space-y-3">
              <h2 className="font-pixel text-3xl text-bloom">
                Future Improvements
              </h2>
              <ul className="space-y-2.5 text-sm font-medium text-soft">
                {study.futureImprovements.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <ChevronRight
                      size={15}
                      className="text-bloom shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Prev / Next */}
          <nav
            aria-label="Case study pagination"
            className="pt-6 border-t-2 border-ink flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
          >
            {prevSlug ? (
              <Link
                href={`/projects/${prevSlug}`}
                className="inline-flex items-center gap-2 px-box px-thin bg-card px-4 py-3 font-pixel text-xl text-ink hover:bg-petal transition-all"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                <span>{caseStudies[prevSlug].title.split("—")[0].trim()}</span>
              </Link>
            ) : (
              <div />
            )}

            {nextSlug && (
              <Link
                href={`/projects/${nextSlug}`}
                className="inline-flex items-center justify-end gap-2 px-box px-thin bg-card px-4 py-3 font-pixel text-xl text-ink hover:bg-petal transition-all"
              >
                <span>{caseStudies[nextSlug].title.split("—")[0].trim()}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
          </nav>
        </article>
      </main>

      <Footer />
    </div>
  );
}
