import {
  Award,
  Bell,
  BookOpen,
  Bot,
  BriefcaseBusiness,
  Calculator,
  CalendarDays,
  ChartNoAxesCombined,
  ChartPie,
  Download,
  FileWarning,
  Flag,
  GitBranch,
  GraduationCap,
  Home,
  Layers3,
  LockKeyhole,
  MapPinned,
  MessageCircle,
  Route,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tags,
  Users,
} from "lucide-react";

export type NavRole = "learner" | "mentor" | "content_editor" | "admin";

export type NavItem = {
  label: string;
  href: string;
  description?: string;
  icon: typeof Home;
};

export type PrimaryNavEntry = {
  id: string;
  label: string;
  href: string;
  icon: typeof Home;
  matchPrefixes: string[];
  children?: NavItem[];
};

export type ContextualTabGroup = {
  id: string;
  label: string;
  prefixes: string[];
  excludePrefixes?: string[];
  tabs: Array<{ label: string; href: string }>;
};

export const AI_ADVISOR_NAV: NavItem = {
  label: "AI Advisor",
  href: "/ai/advisor",
  description: "Ask questions with evidence and visible uncertainty.",
  icon: Bot,
};

export const PRIMARY_NAV: PrimaryNavEntry[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/dashboard",
    icon: Home,
    matchPrefixes: ["/dashboard"],
  },
  {
    id: "learn",
    label: "Learn",
    href: "/learn",
    icon: BookOpen,
    matchPrefixes: ["/learn", "/certifications", "/progress", "/challenges", "/offline"],
    children: [
      { label: "Learning Hub", href: "/learn", description: "Your learning home and active tracks", icon: BookOpen },
      { label: "Courses", href: "/learn/courses", description: "Explore all structured courses", icon: GraduationCap },
      { label: "My courses", href: "/learn/my-courses", description: "Resume lessons in progress", icon: BookOpen },
      { label: "Learning roadmap", href: "/learn/roadmap", description: "Your 90-day study plan", icon: Route },
      { label: "Review queue", href: "/learn/revision", description: "Spaced repetition check-ins", icon: Sparkles },
      { label: "Certifications", href: "/certifications", description: "Tracks and verifiable credentials", icon: Award },
      { label: "Progress & mastery", href: "/progress", description: "XP, streaks and badges", icon: ChartNoAxesCombined },
      { label: "Challenges", href: "/challenges", description: "Calm learning goals", icon: Flag },
      { label: "Offline learning", href: "/offline", description: "Language and offline readiness", icon: Download },
    ],
  },
  {
    id: "explore",
    label: "Explore Assets",
    href: "/asset-classes",
    icon: Layers3,
    matchPrefixes: ["/asset-classes", "/insights", "/knowledge-graph"],
    children: [
      { label: "Asset classes", href: "/asset-classes", description: "Understand all seven asset classes", icon: Layers3 },
      { label: "Local insights", href: "/insights/local", description: "City-level context and sources", icon: MapPinned },
      { label: "City comparison", href: "/insights/compare", description: "Compare cities side by side", icon: ChartPie },
      { label: "Knowledge Graph", href: "/knowledge-graph", description: "Explore linked financial concepts", icon: GitBranch },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    href: "/tools",
    icon: Calculator,
    matchPrefixes: ["/tools", "/sandbox", "/deal-check", "/products", "/purchase-journey", "/vault", "/family"],
    children: [
      { label: "Calculators", href: "/tools", description: "SIP, goal, rent-vs-buy and tax tools", icon: Calculator },
      { label: "Virtual sandbox", href: "/sandbox", description: "Practice with a simulated portfolio", icon: BriefcaseBusiness },
      { label: "Asset marketplace", href: "/sandbox/assets", description: "Browse simulated asset classes", icon: Tags },
      { label: "Portfolio analytics", href: "/sandbox/analytics", description: "Allocation, risk and performance", icon: ChartNoAxesCombined },
      { label: "Sandbox scenarios", href: "/sandbox/scenarios", description: "Historical shock simulations", icon: ShieldAlert },
      { label: "Deal Check", href: "/deal-check", description: "Due-diligence checklist copilot", icon: ShieldCheck },
      { label: "Product Check", href: "/products", description: "Compare funds, stocks and assets", icon: Tags },
      { label: "Purchase journey", href: "/purchase-journey", description: "Six-stage buying checklist", icon: Route },
      { label: "Document vault", href: "/vault", description: "Private record storage status", icon: LockKeyhole },
      { label: "Family mode", href: "/family", description: "Consent-first co-buyer workspace", icon: Users },
    ],
  },
  {
    id: "community",
    label: "Community",
    href: "/community",
    icon: MessageCircle,
    matchPrefixes: ["/community", "/mentors", "/webinars", "/scam-radar", "/regulatory"],
    children: [
      { label: "Discussions", href: "/community", description: "Moderated peer threads", icon: MessageCircle },
      { label: "Case studies", href: "/community/case-studies", description: "Anonymised real-world lessons", icon: BookOpen },
      { label: "Mentors", href: "/mentors", description: "Verified educator directory", icon: Users },
      { label: "Mentor bookings", href: "/mentors/bookings", description: "Your scheduled sessions", icon: CalendarDays },
      { label: "Webinars", href: "/webinars", description: "Live Q&A and replays", icon: CalendarDays },
      { label: "Scam Radar", href: "/scam-radar", description: "Red flags and official portals", icon: ShieldAlert },
      { label: "My scam reports", href: "/scam-radar/reports", description: "Track private submissions", icon: FileWarning },
      { label: "Regulatory updates", href: "/regulatory/alerts", description: "Reviewed rule summaries", icon: ShieldCheck },
    ],
  },
];

export const ACCOUNT_NAV_ITEMS: NavItem[] = [
  { label: "Account settings", href: "/account/settings", icon: Settings },
  { label: "Security settings", href: "/account/security", icon: LockKeyhole },
  { label: "Notifications", href: "/notifications", icon: Bell },
];

export const CONTEXTUAL_TAB_GROUPS: ContextualTabGroup[] = [
  {
    id: "learn",
    label: "Learning sections",
    prefixes: ["/learn", "/certifications", "/progress", "/challenges", "/offline"],
    tabs: [
      { label: "Overview", href: "/learn" },
      { label: "Courses", href: "/learn/courses" },
      { label: "My courses", href: "/learn/my-courses" },
      { label: "Roadmap", href: "/learn/roadmap" },
      { label: "Review", href: "/learn/revision" },
      { label: "Certifications", href: "/certifications" },
      { label: "Progress", href: "/progress" },
      { label: "Challenges", href: "/challenges" },
    ],
  },
  {
    id: "explore",
    label: "Asset exploration",
    prefixes: ["/asset-classes", "/insights", "/knowledge-graph"],
    tabs: [
      { label: "Asset classes", href: "/asset-classes" },
      { label: "Local insights", href: "/insights/local" },
      { label: "Compare cities", href: "/insights/compare" },
      { label: "Knowledge Graph", href: "/knowledge-graph" },
    ],
  },
  {
    id: "tools",
    label: "Financial tools",
    prefixes: ["/tools"],
    tabs: [
      { label: "Overview", href: "/tools" },
      { label: "SIP Calculator", href: "/tools/sip" },
      { label: "Goal Planner", href: "/tools/goal-planner" },
      { label: "Rent vs Buy", href: "/tools/rent-vs-buy" },
      { label: "True Cost of Ownership", href: "/tools/true-cost" },
      { label: "Stress Test", href: "/tools/life-event-stress-test" },
      { label: "Asset Allocation", href: "/tools/allocation" },
    ],
  },
  {
    id: "sandbox",
    label: "Virtual sandbox",
    prefixes: ["/sandbox"],
    tabs: [
      { label: "Overview", href: "/sandbox" },
      { label: "Portfolio", href: "/sandbox/portfolio" },
      { label: "Marketplace", href: "/sandbox/assets" },
      { label: "Transactions", href: "/sandbox/transactions" },
      { label: "Analytics", href: "/sandbox/analytics" },
      { label: "Allocation", href: "/sandbox/allocation" },
      { label: "Risk", href: "/sandbox/risk" },
      { label: "Performance", href: "/sandbox/performance" },
      { label: "Scenarios", href: "/sandbox/scenarios" },
    ],
  },
  {
    id: "decisions",
    label: "Decision workspaces",
    prefixes: ["/deal-check", "/products", "/purchase-journey", "/vault"],
    tabs: [
      { label: "Deal Check", href: "/deal-check" },
      { label: "Product Check", href: "/products" },
      { label: "Purchase Journey", href: "/purchase-journey" },
      { label: "Vault", href: "/vault" },
    ],
  },
  {
    id: "community",
    label: "Community sections",
    prefixes: ["/community", "/mentors", "/webinars"],
    tabs: [
      { label: "Discussions", href: "/community" },
      { label: "Case studies", href: "/community/case-studies" },
      { label: "Mentors", href: "/mentors" },
      { label: "Bookings", href: "/mentors/bookings" },
      { label: "Webinars", href: "/webinars" },
    ],
  },
  {
    id: "safety",
    label: "Safety & regulatory",
    prefixes: ["/scam-radar", "/regulatory"],
    tabs: [
      { label: "Scam Radar", href: "/scam-radar" },
      { label: "Report suspicious activity", href: "/scam-radar/report" },
      { label: "My reports", href: "/scam-radar/reports" },
      { label: "Regulatory alerts", href: "/regulatory/alerts" },
    ],
  },
  {
    id: "family",
    label: "Family workspace",
    prefixes: ["/family"],
    tabs: [
      { label: "Overview", href: "/family" },
      { label: "Shared journeys", href: "/family/shared" },
      { label: "Approvals", href: "/family/approvals" },
      { label: "Consent", href: "/family/consent" },
      { label: "Shared vault", href: "/family/shared-vault" },
      { label: "Notes", href: "/family/notes" },
    ],
  },
  {
    id: "staff",
    label: "Staff console",
    prefixes: ["/staff"],
    tabs: [
      { label: "Overview", href: "/staff" },
      { label: "Users", href: "/staff/users" },
      { label: "Content", href: "/staff/content" },
      { label: "Moderation", href: "/staff/moderation" },
      { label: "Regulatory", href: "/staff/regulatory" },
      { label: "Data sources", href: "/staff/sources" },
      { label: "Audit history", href: "/staff/audit" },
    ],
  },
  {
    id: "account",
    label: "Account settings",
    prefixes: ["/account", "/notifications"],
    tabs: [
      { label: "Settings", href: "/account/settings" },
      { label: "Security", href: "/account/security" },
      { label: "Credentials", href: "/account/credentials" },
      { label: "Notifications", href: "/notifications" },
    ],
  },
];

export const SEARCHABLE_DESTINATIONS: Array<NavItem & { group: string }> = [
  { label: "Dashboard", href: "/dashboard", icon: Home, group: "Overview" },
  { ...AI_ADVISOR_NAV, group: "AI" },
  ...PRIMARY_NAV.flatMap((entry) =>
    (entry.children ?? []).map((item) => ({ ...item, group: entry.label })),
  ),
  ...ACCOUNT_NAV_ITEMS.map((item) => ({ ...item, group: "Account" })),
];

export const TITLE_MAP: Record<string, string> = {
  dashboard: "Dashboard",
  learn: "Learning Hub",
  courses: "Courses",
  "my-courses": "My courses",
  roadmap: "Learning roadmap",
  "asset-classes": "Asset classes",
  progress: "Progress & mastery",
  challenges: "Challenges",
  revision: "Review queue",
  sandbox: "Virtual sandbox",
  tools: "Financial tools",
  "deal-check": "Deal Check",
  ai: "AI Advisor",
  advisor: "AI Advisor",
  products: "Product Check",
  compare: "Comparison",
  "knowledge-graph": "Knowledge Graph",
  "scam-radar": "Scam Radar",
  "purchase-journey": "Purchase journey",
  vault: "Document vault",
  family: "Family mode",
  mentors: "Mentors",
  bookings: "Mentor bookings",
  local: "Local insights",
  notifications: "Notifications",
  insights: "Insights",
  community: "Community",
  webinars: "Webinars",
  "case-studies": "Case studies",
  certifications: "Certifications",
  settings: "Account settings",
  security: "Security settings",
  credentials: "Credentials",
  account: "Account",
  offline: "Offline learning",
  language: "Language & voice",
  regulatory: "Regulatory",
  alerts: "Regulatory alerts",
  staff: "Staff console",
};

export function getActivePrimaryId(pathname: string): string | undefined {
  if (pathname.startsWith("/ai/advisor")) return "ai-advisor";
  return PRIMARY_NAV.find((entry) =>
    entry.matchPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    ),
  )?.id;
}

export function getContextualTabGroup(pathname: string): ContextualTabGroup | undefined {
  return CONTEXTUAL_TAB_GROUPS.find(
    (group) =>
      group.prefixes.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
      ) &&
      !(group.excludePrefixes ?? []).some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
      ),
  );
}

export function getBreadcrumbs(pathname: string): Array<{ label: string; href?: string }> {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0 || pathname === "/dashboard") {
    return [{ label: "Dashboard" }];
  }
  const crumbs: Array<{ label: string; href?: string }> = [
    { label: "Dashboard", href: "/dashboard" },
  ];
  let accum = "";
  parts.forEach((part, index) => {
    accum += `/${part}`;
    const isLast = index === parts.length - 1;
    const label =
      TITLE_MAP[part] ??
      part.replaceAll("-", " ").replace(/^./, (c) => c.toUpperCase());
    crumbs.push(isLast ? { label } : { label, href: accum });
  });
  return crumbs;
}
