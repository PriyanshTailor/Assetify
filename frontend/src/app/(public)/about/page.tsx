import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CTA, Eyebrow } from "@/components/public/public-content";
import { publicMetadata } from "@/lib/site-metadata";
export const metadata = publicMetadata(
  "About Assetify",
  "Learn about Assetify’s education-first approach to asset literacy.",
);
export default function AboutPage() {
  return (
    <>
      <section className="public-about-hero public-wrap">
        <div>
          <Eyebrow>About Assetify</Eyebrow>
          <h1>
            Make space for <em>understanding.</em>
          </h1>
          <p>
            Assetify is being shaped around a simple idea: people deserve a
            clearer way to learn about the assets and decisions they encounter.
          </p>
          <CTA href="/how-it-works">See how it works</CTA>
        </div>
        <div className="public-about-image">
          <Image
            src="/images/editorial-gold-journal.webp"
            alt="Gold bars beside an open journal, representing careful asset research"
            fill
            priority
            sizes="(max-width: 800px) 100vw, 48vw"
          />
          <span>Observe · Question · Understand</span>
        </div>
      </section>
      <section className="public-about-statement public-wrap">
        <Eyebrow>Our point of view</Eyebrow>
        <h2>
          Asset literacy is a <em>practice.</em>
        </h2>
        <p>
          It means learning how different assets work, what questions matter and
          where uncertainty remains. The aim is to support clearer thinking, not
          promise better outcomes.
        </p>
      </section>
      <section className="public-about-values public-wrap">
        {[
          [
            "01",
            "Learn in context",
            "Explore more than definitions: understand structure, costs, risk and the questions behind a decision.",
          ],
          [
            "02",
            "Practise safely",
            "Use educational simulations to explore trade-offs without moving real money.",
          ],
          [
            "03",
            "Keep boundaries clear",
            "See the difference between education, simulation and professional advice.",
          ],
        ].map(([n, t, d]) => (
          <article key={n}>
            <span>{n}</span>
            <h2>{t}</h2>
            <p>{d}</p>
          </article>
        ))}
      </section>
      <section className="public-cta-band public-wrap">
        <h2>Explore the learning landscape.</h2>
        <p>Start with the asset classes or follow the platform workflow.</p>
        <div className="public-actions">
          <CTA href="/learn/asset-classes">Explore asset classes</CTA>
          <Link className="public-text-link" href="/features">
            See features <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </>
  );
}
