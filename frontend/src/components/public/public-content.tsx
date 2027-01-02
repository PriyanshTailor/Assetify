import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Compass,
  FileCheck2,
  Landmark,
  Layers3,
  LockKeyhole,
  MessageCircle,
  Play,
  ShieldCheck,
  Sparkles,
  Sprout,
  WalletCards,
} from "lucide-react";

export const assetClasses = [
  {
    name: "Real estate",
    note: "Property, ownership costs and due diligence",
    token: "real-estate",
    icon: Landmark,
  },
  {
    name: "Automobiles",
    note: "Purchase checks and the cost of ownership",
    token: "automobiles",
    icon: Compass,
  },
  {
    name: "Gold",
    note: "Forms, pricing concepts and risk context",
    token: "gold",
    icon: Sparkles,
  },
  {
    name: "Luxury goods",
    note: "Value, provenance and resale considerations",
    token: "luxury",
    icon: Layers3,
  },
  {
    name: "Stocks",
    note: "Market structure, risk and company basics",
    token: "stocks",
    icon: ArrowUpRight,
  },
  {
    name: "Mutual funds",
    note: "Fund structure, costs and comparisons",
    token: "mutual-funds",
    icon: WalletCards,
  },
  {
    name: "Cryptocurrency",
    note: "Volatility, custody and risk literacy",
    token: "crypto",
    icon: LockKeyhole,
  },
] as const;

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="public-eyebrow">{children}</p>;
}
export function PageIntro({
  label,
  title,
  copy,
}: {
  label: string;
  title: string;
  copy: string;
}) {
  return (
    <section className="public-page-intro">
      <Eyebrow>{label}</Eyebrow>
      <h1>{title}</h1>
      <p>{copy}</p>
    </section>
  );
}
export function SectionHeading({
  label,
  title,
  copy,
}: {
  label: string;
  title: string;
  copy?: string;
}) {
  return (
    <div className="public-section-heading">
      <Eyebrow>{label}</Eyebrow>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </div>
  );
}
export function CTA({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link
      className={
        secondary ? "public-button public-button-secondary" : "public-button"
      }
      href={href}
    >
      {children}
      <ArrowRight size={17} />
    </Link>
  );
}

export function HomePageContent() {
  return (
    <>
      <section className="public-hero public-wrap">
        <div className="public-hero-copy">
          <Eyebrow>
            <span className="eyebrow-rule" />A more thoughtful way to learn
            about assets
          </Eyebrow>
          <h1>
            Build the clarity to <em>understand</em> what you own.
          </h1>
          <p>
            Explore the ideas behind property, funds, gold and more. Learn the
            language, practise your thinking and make room for better questions.
          </p>
          <div className="public-actions">
            <CTA href="/how-it-works">Discover how it works</CTA>
            <Link className="public-text-link" href="/learn/asset-classes">
              Explore asset classes <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="public-hero-foot">
            <span>Learn at your own pace</span>
            <span>Practice with simulated scenarios</span>
            <span>Education first</span>
          </div>
        </div>
        <div className="public-hero-visual">
          <Image
            src="/images/editorial-planning.webp"
            alt="A calm desk with property plans and notes arranged for careful review"
            fill
            priority
            sizes="(max-width: 800px) 100vw, 48vw"
          />
          <div className="public-image-caption">
            <span>01 / A considered start</span>
            <span>Understand before you act</span>
          </div>
          <div className="public-hero-stamp">
            <span>Learn</span>
            <span>with</span>
            <strong>clarity</strong>
          </div>
        </div>
        <span className="public-hero-index">ASSET LITERACY · 01—07</span>
      </section>
      <section className="public-intro-section public-wrap" id="approach">
        <div className="public-intro-aside">
          <Eyebrow>Beyond one asset</Eyebrow>
          <span className="public-outline-number">01</span>
        </div>
        <div className="public-intro-main">
          <h2>
            Good decisions begin with <em>understanding.</em>
          </h2>
          <p>
            Assets have different structures, costs and risks. Assetify is
            designed to help you build a wider foundation of financial and asset
            literacy, then practise how you evaluate choices.
          </p>
          <Link className="public-text-link" href="/about">
            Our point of view <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="public-intro-aside right">
          <span className="public-side-note">
            A learning platform for real-world questions.
          </span>
        </div>
      </section>
      <section className="public-section public-wrap public-assets-section">
        <div className="public-section-row">
          <SectionHeading
            label="Explore the landscape"
            title="Seven asset classes.\nMore ways to learn."
            copy="Start with the fundamentals, then explore how each asset works and what questions to ask."
          />
          <CTA secondary href="/learn/asset-classes">
            Explore all classes
          </CTA>
        </div>
        <AssetGrid />
      </section>
      <section className="public-workflow">
        <div className="public-wrap">
          <SectionHeading
            label="A steady learning loop"
            title="Learn. Practise. Reflect. Improve."
            copy="Move from foundational ideas to simulated practice and thoughtful review."
          />
          <div className="workflow-grid">
            {[
              {
                n: "01",
                t: "Learn",
                d: "Build a foundation with structured lessons and clear explanations.",
                i: BookOpen,
              },
              {
                n: "02",
                t: "Practise",
                d: "Explore sandbox scenarios without connecting real money.",
                i: Play,
              },
              {
                n: "03",
                t: "Evaluate",
                d: "Work through trade-offs, assumptions and due-diligence questions.",
                i: FileCheck2,
              },
              {
                n: "04",
                t: "Improve",
                d: "Reflect on your reasoning and revisit concepts over time.",
                i: Sprout,
              },
            ].map((x) => (
              <article className="workflow-item" key={x.n}>
                <div className="workflow-top">
                  <span>{x.n}</span>
                  <x.i size={19} strokeWidth={1.5} />
                </div>
                <h3>{x.t}</h3>
                <p>{x.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="public-feature-split public-wrap">
        <div className="feature-photo">
          <Image
            src="/images/editorial-learning.webp"
            alt="A thoughtful learning workspace representing guided asset education"
            fill
            sizes="(max-width: 800px) 100vw, 45vw"
          />
        </div>
        <div className="feature-copy">
          <Eyebrow>Built around understanding</Eyebrow>
          <h2>
            Useful tools, grounded in <em>learning.</em>
          </h2>
          <p>
            Explore structured learning, simulated practice and guided
            evaluation in one considered experience.
          </p>
          <ul className="feature-checks">
            <li>
              <Check size={16} /> Learning paths and progress
            </li>
            <li>
              <Check size={16} /> Sandbox scenarios with clear simulation labels
            </li>
            <li>
              <Check size={16} /> Tools for organising questions and comparisons
            </li>
            <li>
              <Check size={16} /> AI-supported explanations with boundaries
            </li>
          </ul>
          <CTA href="/features">Explore platform features</CTA>
        </div>
      </section>
      <section className="public-sandbox">
        <div className="public-wrap sandbox-inner">
          <div>
            <Eyebrow>Practice without pressure</Eyebrow>
            <h2>
              A space to test your <em>thinking.</em>
            </h2>
            <p>
              The sandbox is designed for educational simulations. Scenarios use
              simulated values and do not place orders or move real money.
            </p>
            <CTA href="/features">See how the sandbox works</CTA>
          </div>
          <div
            className="sandbox-card"
            aria-label="Illustrative educational sandbox preview"
          >
            <div className="sandbox-card-head">
              <span>LEARNING SANDBOX</span>
              <span className="sandbox-status">
                <i /> SIMULATED
              </span>
            </div>
            <div className="sandbox-schematic">
              <div className="sandbox-donut">
                <span>
                  Practice
                  <br />
                  portfolio
                </span>
              </div>
              <div className="sandbox-legend">
                <span>
                  <i className="legend-property" />
                  Property concepts
                </span>
                <span>
                  <i className="legend-funds" />
                  Funds &amp; markets
                </span>
                <span>
                  <i className="legend-cash" />
                  Cash planning
                </span>
              </div>
            </div>
            <div className="sandbox-card-foot">
              Illustrative interface · no live market data
            </div>
          </div>
        </div>
      </section>
      <section className="public-advisor public-wrap">
        <div className="advisor-mark">
          <Sparkles size={22} />
        </div>
        <div>
          <Eyebrow>AI Advisor</Eyebrow>
          <h2>
            Questions first. <em>Answers with context.</em>
          </h2>
          <p>
            An educational companion can help explain concepts and organise
            follow-up questions. It is not a personal financial adviser and does
            not make investment recommendations.
          </p>
        </div>
        <CTA secondary href="/features">
          Understand the boundaries
        </CTA>
      </section>
      <section className="public-learning public-wrap">
        <div className="learning-copy">
          <Eyebrow>Learning that grows with you</Eyebrow>
          <h2>
            Build knowledge. <em>Mark your progress.</em>
          </h2>
          <p>
            Explore foundational courses and learning paths designed to make
            complex asset topics easier to approach. Certification pathways are
            part of the product vision; availability depends on platform
            implementation.
          </p>
          <CTA href="/learning">Explore learning</CTA>
        </div>
        <div className="learning-note">
          <div className="learning-note-number">
            01<span> / PATH</span>
          </div>
          <div className="learning-note-line" />
          <strong>Understand the basics</strong>
          <span>Structured learning · self-paced</span>
          <div className="learning-note-badge">
            <BookOpen size={20} />
          </div>
        </div>
      </section>
      <section className="public-trust">
        <div className="public-wrap trust-grid">
          <div>
            <Eyebrow>Our principles</Eyebrow>
            <h2>
              Clarity, care and <em>good boundaries.</em>
            </h2>
            <p>
              Assetify is an educational and decision-support experience.
              Simulations are not transactions, and information is presented
              with context rather than promises.
            </p>
          </div>
          <div className="trust-points">
            <article>
              <ShieldCheck />
              <div>
                <h3>Education-led</h3>
                <p>
                  Explanations and practice are designed to support learning.
                </p>
              </div>
            </article>
            <article>
              <LockKeyhole />
              <div>
                <h3>Privacy-minded</h3>
                <p>
                  Product design should make data access and sharing
                  understandable.
                </p>
              </div>
            </article>
            <article>
              <MessageCircle />
              <div>
                <h3>Clear limitations</h3>
                <p>
                  Sources, assumptions and simulation boundaries should be
                  visible.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className="public-pricing-preview public-wrap">
        <div>
          <Eyebrow>Plans that make room to learn</Eyebrow>
          <h2>
            Start with the <em>foundations.</em>
          </h2>
          <p>
            Review the available plan structure and compare learning features at
            your own pace.
          </p>
        </div>
        <div className="pricing-peek">
          <div>
            <span>Explorer</span>
            <strong>Free</strong>
            <small>Foundational literacy</small>
          </div>
          <div>
            <span>Intelligence Pro</span>
            <strong>
              ₹499<small> / month</small>
            </strong>
            <small>More learning and practice</small>
          </div>
          <Link href="/pricing" aria-label="View all pricing plans">
            <ArrowUpRight />
          </Link>
        </div>
        <Link className="public-text-link" href="/pricing">
          Compare plans and features <ArrowRight size={15} />
        </Link>
        <p className="pricing-disclosure">
          Plan information only. Account subscriptions and payment processing
          are not available here.
        </p>
      </section>
      <section className="public-final-cta">
        <div className="public-wrap">
          <Eyebrow>A considered next step</Eyebrow>
          <h2>
            Start with a question.
            <br />
            <em>Build from there.</em>
          </h2>
          <div className="public-actions">
            <CTA href="/learning">Explore learning</CTA>
            <Link className="public-text-link" href="/contact">
              Talk to the team <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function AssetGrid() {
  return (
    <div className="asset-grid">
      {assetClasses.map(({ name, note, token, icon: Icon }, index) => (
        <article className={`asset-card asset-${token}`} key={name}>
          <div className="asset-card-top">
            <span className="asset-index">0{index + 1}</span>
            <span className="asset-icon">
              <Icon size={19} strokeWidth={1.5} />
            </span>
          </div>
          <h3>{name}</h3>
          <p>{note}</p>
          <span className="asset-card-arrow" aria-hidden="true">
            <ArrowUpRight size={16} />
          </span>
        </article>
      ))}
    </div>
  );
}

export function PricingContent() {
  const plans = [
    {
      name: "Explorer",
      price: "Free",
      summary: "Foundational literacy & calculators",
      items: [
        "Foundation courses",
        "Educational sandbox with simulated seed balance",
        "Core learning resources",
      ],
      featured: false,
    },
    {
      name: "Intelligence Pro",
      price: "₹499",
      suffix: " / month",
      summary: "More room to practise and evaluate",
      items: [
        "Everything in Explorer",
        "Unlimited deal checks",
        "AI Advisor learning support",
        "Negotiation practice",
        "Credential passport",
      ],
      featured: true,
    },
    {
      name: "Family & Co-Buyer",
      price: "₹899",
      suffix: " / month",
      summary: "Shared learning for a purchase journey",
      items: [
        "Everything in Intelligence Pro",
        "Shared purchase journey",
        "Shared document vault",
        "Co-buyer approvals",
      ],
      featured: false,
    },
  ];
  return (
    <>
      <PageIntro
        label="Pricing & plans"
        title="A plan for your next step."
        copy="A clear view of the current plan structure, grounded in the product reference data."
      />
      <section className="public-wrap pricing-page">
        <div className="pricing-grid">
          {plans.map((p) => (
            <article
              className={`plan-card ${p.featured ? "plan-featured" : ""}`}
              key={p.name}
            >
              {p.featured && (
                <span className="plan-kicker">MORE ROOM TO PRACTISE</span>
              )}
              <h2>{p.name}</h2>
              <p>{p.summary}</p>
              <div className="plan-price">
                {p.price}
                {p.suffix && <span>{p.suffix}</span>}
              </div>
              <ul>
                {p.items.map((item) => (
                  <li key={item}>
                    <Check size={16} />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                className={
                  p.featured
                    ? "public-button"
                    : "public-button public-button-secondary"
                }
                href="/contact"
              >
                Ask about this plan <ArrowRight size={16} />
              </Link>
            </article>
          ))}
        </div>
        <p className="pricing-disclosure">
          These cards describe the plan structure from the project reference
          data. Billing, subscriptions and payment processing are not connected.
        </p>
      </section>
      <section className="public-cta-band public-wrap">
        <h2>Still deciding where to begin?</h2>
        <p>
          Explore the platform or ask a question about the learning experience.
        </p>
        <CTA href="/contact">Contact Assetify</CTA>
      </section>
    </>
  );
}

export function FAQContent() {
  const faqs = [
    [
      "What is Assetify?",
      "Assetify is an educational asset-literacy and decision-support platform concept. It brings together learning, simulated practice and tools for exploring questions about different assets.",
    ],
    [
      "Does Assetify provide financial advice?",
      "No. The platform is for education and decision support. It does not provide personalised investment recommendations or guarantee outcomes.",
    ],
    [
      "Does the sandbox use real money?",
      "No. Sandbox activity is simulated for learning and does not place trades or move real funds.",
    ],
    [
      "Which asset classes can I explore?",
      "The learning experience covers real estate, automobiles, gold, luxury goods, stocks, mutual funds and cryptocurrency.",
    ],
    [
      "Are prices and market data live?",
      "No live feed is connected in this frontend. Any future market information should identify its source and freshness.",
    ],
    [
      "Can I subscribe or pay online?",
      "The public site describes plan tiers, but account subscriptions and payment processing are not connected.",
    ],
    [
      "How can I reach the team?",
      "Use the contact page to validate your message details. Message delivery is not connected yet, so the current form will not send submissions.",
    ],
  ];
  return (
    <>
      <PageIntro
        label="Frequently asked questions"
        title="A little more clarity."
        copy="Answers about the learning experience, simulations and product boundaries."
      />
      <section className="public-wrap faq-list">
        {faqs.map(([q, a], i) => (
          <details key={q} className="faq-item">
            <summary>
              <span className="faq-number">0{i + 1}</span>
              <span>{q}</span>
              <span className="faq-plus" aria-hidden="true">
                +
              </span>
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <section className="public-cta-band public-wrap">
        <h2>Have another question?</h2>
        <p>Visit the contact page to prepare a message.</p>
        <CTA href="/contact">Go to contact</CTA>
      </section>
    </>
  );
}

export function LegalContent({
  kind,
}: {
  kind: "privacy" | "terms" | "disclaimer";
}) {
  const content = {
    privacy: {
      label: "Privacy policy",
      title: "Your information deserves care.",
      intro:
        "This page describes the privacy principles intended for Assetify. Final operational details must be confirmed by the service operator before publication.",
      sections: [
        [
          "Information and purpose",
          "The product may need account, learning-progress and user-submitted information to provide its features. Collect only information required for a stated product purpose.",
        ],
        [
          "Sharing and access",
          "Private records should remain private by default. Any sharing should be scoped, visible and based on a clear user action.",
        ],
        [
          "Retention and security",
          "Retention periods, processors, hosting locations and contact routes must be documented by the operator. Technical and organisational safeguards should protect stored information.",
        ],
        [
          "Your choices",
          "Users should have clear ways to review, correct or remove information where applicable. A working request process and contact channel have not yet been configured.",
        ],
      ],
    },
    terms: {
      label: "Terms of service",
      title: "A clear foundation for use.",
      intro:
        "This is a product-level summary for review. It is not a complete legal agreement and should be finalised by the service operator before publication.",
      sections: [
        [
          "Educational purpose",
          "Assetify is intended to support learning and decision-making literacy. It is not a broker, investment adviser, lender, insurer or transaction service.",
        ],
        [
          "Simulated activity",
          "Sandbox examples are educational simulations. They do not execute transactions or represent guaranteed outcomes.",
        ],
        [
          "Information and availability",
          "Educational content may be incomplete or change over time. Future data-backed features should show sources, dates and limitations.",
        ],
        [
          "Responsible use",
          "Use the platform lawfully and respect the privacy and access rights of other people. Do not treat general educational material as personalised professional advice.",
        ],
      ],
    },
    disclaimer: {
      label: "Educational disclaimer",
      title: "Learn broadly. Decide with care.",
      intro:
        "Assetify is an educational and decision-support experience. Its content is general information and is not tailored to your circumstances.",
      sections: [
        [
          "Not financial advice",
          "Nothing on this site is a recommendation to buy, sell or hold an asset, or a substitute for advice from a qualified professional who understands your situation.",
        ],
        [
          "Risk and uncertainty",
          "Assets can lose value and carry different risks, costs, liquidity constraints and legal considerations. Educational examples cannot account for every circumstance.",
        ],
        [
          "Simulations",
          "Sandbox and calculator outputs are illustrative. Assumptions, simulated values and outputs do not predict future performance.",
        ],
        [
          "Do your own diligence",
          "Check current documents and independent sources. For legal, tax, financial or other regulated questions, consider consulting a suitably qualified professional.",
        ],
      ],
    },
  }[kind];
  return (
    <>
      <PageIntro
        label={content.label}
        title={content.title}
        copy={content.intro}
      />
      <article className="public-wrap legal-content">
        <p className="legal-review-note">
          {kind === "disclaimer"
            ? "Please read this alongside the terms of service."
            : "Draft product principles · operational details require confirmation before launch."}
        </p>
        {content.sections.map(([heading, body], i) => (
          <section key={heading}>
            <span>0{i + 1}</span>
            <div>
              <h2>{heading}</h2>
              <p>{body}</p>
            </div>
          </section>
        ))}
      </article>
    </>
  );
}
