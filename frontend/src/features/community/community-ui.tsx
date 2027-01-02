import Link from "next/link";
import { CalendarDays, CircleAlert, FileText, MessageCircle, ShieldCheck, Users } from "lucide-react";
import { getServerI18n } from "@/lib/i18n/server";
import { SUITE_MESSAGES } from "@/lib/i18n/suite-messages";

type CommunityArea = "community" | "case-studies" | "mentors" | "mentor-bookings" | "webinars";

const iconMap: Record<CommunityArea, typeof MessageCircle> = {
  community: MessageCircle,
  "case-studies": FileText,
  mentors: Users,
  "mentor-bookings": CalendarDays,
  webinars: CalendarDays,
};

export async function CommunityAreaPage({ area }: { area: CommunityArea }) {
  const { language, extra } = await getServerI18n();
  const cp = extra.communityPage;
  const cc = (SUITE_MESSAGES[language] ?? SUITE_MESSAGES.en).communityCards;
  const content = cp.areas[area];
  const Icon = iconMap[area];
  return <div className="community-page"><header className="community-hero"><div><p className="dash-eyebrow">{content.eyebrow}</p><h1>{content.title}</h1><p>{content.intro}</p></div><span className="community-hero-icon"><Icon size={23} /></span></header><section className="community-status" role="status"><CircleAlert size={20} /><div><h2>{content.emptyTitle}</h2><p>{content.note}</p></div></section><section className="community-guardrails"><p className="dash-eyebrow">{cp.howItWorksEyebrow}</p><h2>{cp.howItWorksTitle}</h2><div className="community-needs-grid">{(area === "community" ? [[cc.modTitle, cc.modCopy], [cc.safeTitle, cc.safeCopy]] : area === "case-studies" ? [["Anonymised records", "Published case studies with identifying details removed."], ["Evidence-led lessons", "Asset class, situation, decision, outcome and key takeaways."]] : area === "mentors" || area === "mentor-bookings" ? [["Verified mentors", "Active mentor profiles with verification and specialisation areas."], ["Reliable booking", "Live availability and confirmed slot reservations to prevent double booking."]] : [["Session catalogue", "Upcoming, live and replay sessions with verified schedules."], ["Registration and Q&A", "Personal registrations, reminders and moderated questions."]]).map(([title, text]) => <article key={title}><ShieldCheck size={17} /><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></section><section className="community-notice"><ShieldCheck size={17} /><p>{cp.footerNote}</p></section></div>;
}

export function CommunityThreadUnavailable({ threadId }: { threadId: string }) {
  return <div className="community-page"><Link href="/community" className="community-back">← Community discussions</Link><section className="community-status"><CircleAlert size={20} /><div><p className="dash-eyebrow">THREAD</p><h1>Discussion unavailable</h1><p>No authorised published thread matching <code>{threadId}</code> is available. Removed or under-moderation content is not exposed.</p></div></section></div>;
}

export function MentorDetailUnavailable({ mentorId }: { mentorId: string }) {
  return <div className="community-page"><Link href="/mentors" className="community-back">← Mentor directory</Link><section className="community-status"><CircleAlert size={20} /><div><p className="dash-eyebrow">MENTOR PROFILE</p><h1>Mentor profile unavailable</h1><p>No active verified mentor matching <code>{mentorId}</code> is available. Slots and bookings are not inferred from a cached client view.</p></div></section><p className="community-inline-note">Booking must check the mentor’s current server-side availability and atomically reserve the unique slot.</p></div>;
}

export function WebinarDetailUnavailable({ webinarId }: { webinarId: string }) {
  return <div className="community-page"><Link href="/webinars" className="community-back">← Webinars</Link><section className="community-status"><CircleAlert size={20} /><div><p className="dash-eyebrow">WEBINAR DETAILS</p><h1>Webinar unavailable</h1><p>No authorised webinar matching <code>{webinarId}</code> is available. Registration, Q&A, stream and replay links are not shown.</p></div></section></div>;
}
