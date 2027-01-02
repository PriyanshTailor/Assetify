"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { AssetClassGraphic } from "@/components/visuals/asset-graphics";
import { motionEase, staggerItemVariants, staggerVariants } from "@/lib/motion";

const Hero3DScene = dynamic(
  () =>
    import("@/components/visuals/hero-3d-scene").then((mod) => mod.Hero3DScene),
  {
    ssr: false,
    loading: () => <div className="tf-3d-stage tf-3d-loading" aria-hidden="true" />,
  },
);

const assetKeys = [
  "real_estate",
  "automobiles",
  "gold",
  "luxury_goods",
  "stocks",
  "mutual_funds",
  "cryptocurrency",
] as const;

export function HomeHeroExperience() {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion() === true;

  return (
    <div className="tf-home">
      {/* HERO: 3D Interactive Scene + Animated Typography */}
      <section className="tf-home-hero">
        <div className="tf-home-hero-bg" aria-hidden="true" />
        <div className="tf-home-hero-inner">
          <div className="tf-home-hero-copy">
            <motion.p
              className="tf-home-eyebrow"
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: motionEase }}
            >
              <span className="tf-eyebrow-dot" aria-hidden="true" />
              {t.home.eyebrow}
            </motion.p>

            <motion.h1
              className="tf-home-h1"
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: motionEase }}
            >
              {t.home.heroTitleBefore}
              <em>{t.home.heroTitleEmphasis}</em>
              {t.home.heroTitleAfter}
            </motion.h1>

            <motion.p
              className="tf-home-lead"
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.16, ease: motionEase }}
            >
              {t.home.heroCopy}
            </motion.p>

            <motion.div
              className="tf-home-actions"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.24, ease: motionEase }}
            >
              <Link href="/register" className="tf-btn-brass">
                {t.home.primaryCta}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/learn/asset-classes" className="tf-btn-ghost">
                {t.home.secondaryCta}
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </motion.div>

            <motion.div
              className="tf-home-trust"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.34 }}
            >
              <span>{t.home.footPace}</span>
              <span>•</span>
              <span>{t.home.footSandbox}</span>
              <span>•</span>
              <span>{t.home.footEducation}</span>
            </motion.div>
          </div>

          <div className="tf-home-hero-visual">
            <Hero3DScene />
          </div>
        </div>
      </section>

      {/* SECTION 2: Scroll-triggered Approach */}
      <motion.section
        className="tf-home-section"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: motionEase }}
      >
        <div className="tf-home-approach">
          <div className="tf-home-approach-meta">
            <p className="tf-home-kicker">{t.home.approachEyebrow}</p>
            <span className="tf-home-big-num" aria-hidden="true">01</span>
          </div>
          <div className="tf-home-approach-body">
            <h2>
              {t.home.approachTitle}
              <em>{t.home.approachTitleEmphasis}</em>
            </h2>
            <p>{t.home.approachCopy}</p>
          </div>
        </div>
      </motion.section>

      {/* SECTION 3: 7 Asset Classes with custom geometric SVG graphics */}
      <section className="tf-home-section">
        <div className="tf-home-section-head">
          <p className="tf-home-kicker">{t.home.assetsEyebrow}</p>
          <h2>{t.home.assetsTitle}</h2>
          <p>{t.home.assetsCopy}</p>
        </div>

        <motion.div
          className="tf-home-asset-grid"
          variants={staggerVariants}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
        >
          {assetKeys.map((key) => (
            <motion.div
              key={key}
              variants={staggerItemVariants}
              whileHover={reduceMotion ? undefined : { y: -4 }}
              transition={{ duration: 0.2, ease: motionEase }}
            >
              <Link href="/learn/asset-classes" className="tf-home-asset-card">
                <AssetClassGraphic code={key} size={26} />
                <h3>{t.assets[key]}</h3>
                <p>{t.assets[`${key}_note` as const]}</p>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* SECTION 4: 3 Core Pillars */}
      <section className="tf-home-section">
        <div className="tf-home-section-head">
          <p className="tf-home-kicker">{t.home.featuresEyebrow}</p>
          <h2>{t.home.featuresTitle}</h2>
          <p>{t.home.featuresCopy}</p>
        </div>

        <motion.div
          className="tf-home-pillars"
          variants={staggerVariants}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <motion.article className="tf-pillar-card tone-forest" variants={staggerItemVariants}>
            <span className="tf-pillar-icon" aria-hidden="true">
              <BookOpen size={22} />
            </span>
            <h3>{t.navigation.learn}</h3>
            <p>{t.dashboard.stepLearnDesc}</p>
          </motion.article>
          <motion.article className="tf-pillar-card tone-brass" variants={staggerItemVariants}>
            <span className="tf-pillar-icon" aria-hidden="true">
              <BriefcaseBusiness size={22} />
            </span>
            <h3>{t.tools.sandbox}</h3>
            <p>{t.dashboard.stepSandboxDesc}</p>
          </motion.article>
          <motion.article className="tf-pillar-card tone-terracotta" variants={staggerItemVariants}>
            <span className="tf-pillar-icon" aria-hidden="true">
              <ShieldCheck size={22} />
            </span>
            <h3>{t.tools.dealCheck}</h3>
            <p>{t.dashboard.stepCalcDesc}</p>
          </motion.article>
        </motion.div>
      </section>

      {/* SECTION 5: Mist-Sage Learning Journey Band */}
      <div className="tf-home-band-sage">
        <section className="tf-home-section">
          <div className="tf-home-section-head">
            <p className="tf-home-kicker">How it works</p>
            <h2>Three calm steps to stronger asset literacy</h2>
          </div>
          <div className="tf-journey-grid">
            <article className="tf-journey-step">
              <span className="tf-journey-num">01</span>
              <h3>Build foundations</h3>
              <p>Read concise, jargon-free lessons across property, gold, stocks, mutual funds, automobiles, luxury goods, and crypto.</p>
            </article>
            <article className="tf-journey-step">
              <span className="tf-journey-num">02</span>
              <h3>Test scenarios safely</h3>
              <p>Run transparent SIP, goal, rent-vs-buy, and ownership-cost calculators and practise inside the virtual sandbox.</p>
            </article>
            <article className="tf-journey-step">
              <span className="tf-journey-num">03</span>
              <h3>Evaluate before acting</h3>
              <p>Organise due-diligence questions with Deal Check, review scam red flags, and keep your decisions grounded in evidence.</p>
            </article>
          </div>
        </section>
      </div>

      {/* SECTION 6: Dark Forest Virtual Sandbox Spotlight */}
      <div className="tf-home-band-forest">
        <section className="tf-home-section tf-sandbox-spot">
          <div>
            <p className="tf-home-eyebrow">Practice without real-money risk</p>
            <h2>Learn by doing in the Virtual Sandbox</h2>
            <p>
              Experiment with simulated cash across seven asset classes, see how
              diversification affects outcomes, and build habits before making
              real-world commitments.
            </p>
            <Link href="/register" className="tf-btn-brass">
              {t.common.createAccount} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="tf-sandbox-stats">
            <div className="tf-sandbox-stat">
              <strong>7</strong>
              <span>Asset classes covered</span>
            </div>
            <div className="tf-sandbox-stat">
              <strong>0%</strong>
              <span>Real money at risk</span>
            </div>
            <div className="tf-sandbox-stat">
              <strong>6</strong>
              <span>Indian languages supported</span>
            </div>
            <div className="tf-sandbox-stat">
              <strong>8+</strong>
              <span>Transparent calculators</span>
            </div>
          </div>
        </section>
      </div>

      {/* SECTION 7: FAQ Preview */}
      <section className="tf-home-section">
        <div className="tf-home-section-head">
          <p className="tf-home-kicker">Questions &amp; clarity</p>
          <h2>Common questions</h2>
        </div>
        <div className="tf-faq-list">
          <details className="tf-faq-item">
            <summary>Does ASSETIFY execute real trades or give investment advice?</summary>
            <p>No. ASSETIFY is strictly an educational and decision-support platform. All sandbox activity uses simulated cash and illustrative prices.</p>
          </details>
          <details className="tf-faq-item">
            <summary>Is it beginner-friendly if I have never invested before?</summary>
            <p>Yes. Every concept starts with plain-language explanations, adjustable text sizes (15px–20px), and step-by-step calculators.</p>
          </details>
          <details className="tf-faq-item">
            <summary>Which Indian languages are supported?</summary>
            <p>You can switch the interface between English, Hindi, Gujarati, Marathi, Tamil, and Kannada directly from the top navbar.</p>
          </details>
        </div>
      </section>

      {/* SECTION 8: Final Forest + Brass CTA */}
      <div className="tf-home-band-forest">
        <div className="tf-final-cta">
          <h2>Ready to understand assets with clarity?</h2>
          <p>Create a free learning account and start exploring at your own pace.</p>
          <Link href="/register" className="tf-btn-brass">
            {t.common.createAccount} <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
