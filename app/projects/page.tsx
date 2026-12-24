import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import VisitTracker from "@/components/providers/VisitTracker";
import ProjectsDirectory from "@/components/projects/ProjectsDirectory";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects | Suryachalam V M",
  description:
    "Full archive of production platforms, hybrid mobile apps, and engineering projects by Suryachalam V M.",
};

export default function ProjectsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <VisitTracker />
      <Navbar />
      <main className="flex-1 pt-28 pb-20 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="space-y-4">
            <Link
              href="/#projects"
              className="inline-flex items-center gap-2 px-box px-thin bg-card px-3 py-1.5 font-pixel text-xl text-ink hover:bg-bloom hover:text-white transition-all"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to Home</span>
            </Link>

            <div className="flex items-center gap-3">
              <h1 className="font-pixel text-5xl md:text-7xl text-ink">
                All projects
              </h1>
            </div>

            <p className="text-soft font-medium max-w-2xl leading-relaxed">
              Filter by type or search by technology. The larger ones have case studies with architecture and
              database diagrams.
            </p>
          </div>

          <ProjectsDirectory projects={projects} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
