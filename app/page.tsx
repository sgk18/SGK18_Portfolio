import Navbar from "@/components/layout/Navbar";
import VisitTracker from "@/components/providers/VisitTracker";
import About from "@/components/home/About";
import Contact from "@/components/home/Contact";
import Experience from "@/components/home/Experience";
import Hero from "@/components/home/Hero";
import Projects from "@/components/home/Projects";
import Research from "@/components/home/Research";
import Skills from "@/components/home/Skills";
import Work from "@/components/home/Work";

export default function Home() {
  return (
    <main className="relative w-full overflow-x-clip">
      <VisitTracker />
      <Navbar />
      <Hero />
      <Work />
      <Projects />
      <Experience />
      <Research />
      <Skills />
      <About />
      <Contact />
    </main>
  );
}
