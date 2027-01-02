import { BookOpen, Compass, FileCheck2, Sprout } from "lucide-react";
import { CTA, PageIntro } from "@/components/public/public-content";
import { publicMetadata } from "@/lib/site-metadata";
export const metadata = publicMetadata(
  "How Assetify works",
  "A learning loop for understanding assets, practising and reflecting.",
);
const steps = [
  {
    n: "01",
    title: "Learn the foundations",
    copy: "Follow structured lessons that introduce asset concepts in plain language.",
    icon: BookOpen,
  },
  {
    n: "02",
    title: "Explore and practise",
    copy: "Use guided tools and simulated scenarios to examine how choices and assumptions interact.",
    icon: Compass,
  },
  {
    n: "03",
    title: "Evaluate with context",
    copy: "Organise questions, compare considerations and notice what information is missing.",
    icon: FileCheck2,
  },
  {
    n: "04",
    title: "Reflect and improve",
    copy: "Review your reasoning and revisit concepts as your understanding develops.",
    icon: Sprout,
  },
];
export default function HowItWorksPage() {
  return (
    <>
      <PageIntro
        label="How it works"
        title="A learning loop, built around real questions."
        copy="Move from concepts to practice, then take time to reflect on what you learned."
      />
      <section className="public-wrap how-steps">
        {steps.map(({ n, title, copy, icon: Icon }) => (
          <article key={n}>
            <span className="how-step-number">{n}</span>
            <Icon size={22} />
            <div>
              <h2>{title}</h2>
              <p>{copy}</p>
            </div>
          </article>
        ))}
      </section>
      <section className="public-wrap how-note">
        <span>Important boundary</span>
        <p>
          Learning tools and sandbox examples are educational. They do not
          execute transactions, predict returns or replace qualified
          professional advice.
        </p>
      </section>
      <section className="public-cta-band public-wrap">
        <h2>Choose a place to begin.</h2>
        <div className="public-actions">
          <CTA href="/learning">Explore learning</CTA>
          <CTA href="/learn/asset-classes" secondary>
            Browse asset classes
          </CTA>
        </div>
      </section>
    </>
  );
}
