import Link from "next/link";
import { BookOpen, ChevronRight, Compass, FileCheck2 } from "lucide-react";
import { CTA, Eyebrow, PageIntro } from "@/components/public/public-content";
import { publicMetadata } from "@/lib/site-metadata";
export const metadata = publicMetadata(
  "Learning platform",
  "Explore Assetify’s learning approach and foundational asset literacy.",
);
export default function LearningPage() {
  return (
    <>
      <PageIntro
        label="Learning platform"
        title="Build knowledge, one clear idea at a time."
        copy="A structured approach to asset literacy, designed to make room for questions, practice and reflection."
      />
      <section className="public-wrap learning-overview-grid">
        {[
          {
            i: BookOpen,
            t: "Structured learning",
            d: "Start with foundational ideas and build understanding step by step.",
          },
          {
            i: Compass,
            t: "Practice in context",
            d: "Explore how concepts connect through guided, educational scenarios.",
          },
          {
            i: FileCheck2,
            t: "Review your progress",
            d: "Revisit concepts and reflect on your learning as you go.",
          },
        ].map(({ i: Icon, t, d }) => (
          <article key={t}>
            <Icon size={22} />
            <h2>{t}</h2>
            <p>{d}</p>
          </article>
        ))}
      </section>
      <section className="public-wrap learning-path-card">
        <div>
          <Eyebrow>A place to begin</Eyebrow>
          <h2>Asset literacy foundations</h2>
          <p>
            An introduction to the language, structure and questions found
            across different asset classes.
          </p>
          <span className="learning-status">
            Course catalogue integration is not connected yet.
          </span>
        </div>
        <Link className="public-text-link" href="/learn/asset-classes">
          Browse asset classes <ChevronRight size={16} />
        </Link>
      </section>
      <section className="public-cta-band public-wrap">
        <h2>Learning should lead to better questions.</h2>
        <CTA href="/how-it-works">See the learning loop</CTA>
      </section>
    </>
  );
}
