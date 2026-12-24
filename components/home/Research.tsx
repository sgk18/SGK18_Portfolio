import { publicationsData } from "@/data/publications";
import Reveal from "./Reveal";
import StudyLink from "./StudyLink";
import { Section, Title } from "./ui";

export default function Research() {
  const paper = publicationsData[0];
  return (
    <Section id="research">
      <Reveal><Title>I presented a paper in November</Title></Reveal>
      <Reveal>
        <article className="px-box grid bg-card md:grid-cols-[1fr_1.9fr]">
          <div className="flex flex-col justify-center bg-ink p-6 text-white md:p-8">
            <p className="font-pixel text-7xl leading-none text-[#f28fbc]">15 of 57</p>
            <p className="mt-3 text-lg">
              NAAC data items that share an underlying data element with the NIRF ranking. Colleges often report as if they all did.
            </p>
          </div>
          <div className="p-6 md:p-8">
            <h3 className="text-xl font-bold leading-snug text-balance">{paper.title}</h3>
            <p className="mt-2 text-sm font-semibold text-bloom">{paper.role}. {paper.venue}</p>
            <p className="mt-4 text-soft">{paper.oneLineSummary}</p>
            <p className="mt-4 text-sm text-soft">With {paper.coAuthors.join(", ")}. {paper.status}.</p>
            <p className="mt-5"><StudyLink id={paper.caseStudySlug} /></p>
          </div>
        </article>
      </Reveal>
    </Section>
  );
}
