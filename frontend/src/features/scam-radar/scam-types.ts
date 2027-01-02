export const scamCategories = [
  { slug: "property-fraud", title: "Property fraud", assetClass: "real_estate", summary: "Learn to pause and independently check the project, seller authority, title paperwork and payment recipient." },
  { slug: "fake-rera", title: "Fake RERA registration", assetClass: "real_estate", summary: "Treat screenshots and copied registration numbers as unverified until checked on the relevant official state portal." },
  { slug: "double-sale", title: "Double-sale fraud", assetClass: "real_estate", summary: "Check the chain of documents and ownership with qualified professionals before paying or signing." },
  { slug: "odometer-tampering", title: "Automobile odometer tampering", assetClass: "automobiles", summary: "Compare service records, inspection findings and wear indicators; a displayed reading alone is not proof." },
  { slug: "accident-concealment", title: "Accident-history concealment", assetClass: "automobiles", summary: "Arrange an independent inspection and ask for maintenance, insurance and repair records." },
  { slug: "fake-hallmarking", title: "Fake gold hallmarking", assetClass: "gold", summary: "Use the official BIS verification route for hallmark information and retain an itemised invoice." },
  { slug: "counterfeit-luxury", title: "Counterfeit luxury goods", assetClass: "luxury_goods", summary: "Request provenance and independent authentication; packaging and seller claims are not verification." },
  { slug: "investment-scams", title: "Investment scams", assetClass: "stocks", summary: "Be cautious of guaranteed outcomes, pressure to act quickly, and requests to send money to personal accounts." },
  { slug: "mutual-fund-impersonation", title: "Mutual fund impersonation", assetClass: "mutual_funds", summary: "Check scheme and intermediary details through independent official sources; copied branding does not establish authenticity." },
  { slug: "pump-and-dump", title: "Pump-and-dump schemes", assetClass: "stocks", summary: "Promotional claims and sudden online attention do not establish a security's quality or fair value." },
  { slug: "fake-trading-apps", title: "Fake trading apps", assetClass: "stocks", summary: "Check an intermediary independently through official sources before installing software or sharing credentials." },
  { slug: "crypto-scams", title: "Cryptocurrency scams", assetClass: "cryptocurrency", summary: "Understand custody and transfer risks; a transaction sent to an unknown wallet may be difficult to reverse." },
  { slug: "phishing-wallet-theft", title: "Phishing and wallet theft", assetClass: "cryptocurrency", summary: "Never share seed phrases, private keys, OTPs or recovery codes, and avoid signing unfamiliar prompts." },
] as const;

export type ScamCategory = (typeof scamCategories)[number];
export type ScamReportStatus = "unverified_submission" | "in_moderation" | "verified_pattern" | "evidence_requested" | "archived_unsubstantiated";
export type ScamReport = { reportCode: string; reporterUserId: string; threatCategory: string; patternSummary: string; channelPlatform?: string; exposureInr?: number; observedRedFlags: string[]; verificationStatus: ScamReportStatus; submittedAt: string };

export const seededPortals = [
  { code: "sebi_check", name: "SEBI Check & Sachet", url: "https://www.sebi.gov.in/", description: "Seeded reference for checking securities-market intermediaries and investor resources.", assetClass: "stocks" },
  { code: "maharera", name: "MahaRERA / State RERA", url: "https://maharera.maharashtra.gov.in/", description: "Seeded reference for Maharashtra project registration; use the relevant state authority where applicable.", assetClass: "real_estate" },
  { code: "bis_care", name: "BIS Care App (HUID)", url: "https://www.bis.gov.in/", description: "Seeded reference for BIS hallmarking information and verification resources.", assetClass: "gold" },
  { code: "cybercrime_1930", name: "Cyber Crime 1930 / Chakshu", url: "https://cybercrime.gov.in/", description: "Seeded reference for reporting cybercrime and finding official guidance.", assetClass: null },
] as const;

export const generalChecklist = [
  "Pause if someone pressures you to decide or transfer money immediately.",
  "Verify identities, registrations and documents independently using official channels.",
  "Confirm the payment recipient and keep records of communications and receipts.",
  "Do not share passwords, OTPs, private keys or recovery phrases.",
  "Ask a qualified professional when ownership, legal status or product terms are unclear.",
] as const;
