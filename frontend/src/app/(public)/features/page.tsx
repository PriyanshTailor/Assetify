import {
  BookOpen,
  Compass,
  FileCheck2,
  LockKeyhole,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { CTA, PageIntro } from "@/components/public/public-content";
import { publicMetadata } from "@/lib/site-metadata";
export const metadata = publicMetadata(
  "Platform features",
  "Explore the learning, sandbox and decision-support features planned for Assetify.",
);
const features = [
  {
    icon: BookOpen,
    title: "Learning paths",
    copy: "Structured lessons introduce foundational asset concepts and support steady progress.",
  },
  {
    icon: Compass,
    title: "Virtual sandbox",
    copy: "Practice with educational simulations that do not connect to real funds or trading.",
  },
  {
    icon: WalletCards,
    title: "Financial tools",
    copy: "Use calculators and comparison frameworks to organise assumptions and questions.",
  },
  {
    icon: FileCheck2,
    title: "Deal check",
    copy: "A guided due-diligence workflow can help structure information for review.",
  },
  {
    icon: Sparkles,
    title: "AI Advisor",
    copy: "AI-supported explanations are intended to help explore concepts, with clear limits and context.",
  },
  {
    icon: LockKeyhole,
    title: "Shared journeys",
    copy: "Future family workflows are designed around scoped access and clear consent.",
  },
];
export default function FeaturesPage() {
  return (
    <>
      <PageIntro
        label="Platform features"
        title="Tools for learning, practice and clearer questions."
        copy="A connected set of learning experiences designed around understanding assets and evaluating decisions."
      />
      <section className="public-wrap features-grid">
        {features.map(({ icon: Icon, title, copy }, i) => (
          <article key={title}>
            <span className="feature-index">0{i + 1}</span>
            <Icon size={21} />
            <h2>{title}</h2>
            <p>{copy}</p>
          </article>
        ))}
      </section>
      <section className="public-wrap feature-boundary">
        <div>
          <span>Built with care</span>
          <h2>Useful context, visible limits.</h2>
          <p>
            Feature descriptions are directional. Data integrations and several
            backend workflows are not available in this frontend.
          </p>
        </div>
        <CTA href="/how-it-works">See how it works</CTA>
      </section>
    </>
  );
}
