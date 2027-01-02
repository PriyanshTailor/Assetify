import Link from "next/link";
export default function StaffAccessDeniedPage() { return <div className="admin-page"><section className="admin-panel"><h1>Staff access required</h1><p>Your current session does not have an administrative or editorial role.</p><Link href="/dashboard">Return to dashboard</Link></section></div>; }
