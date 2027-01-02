import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthenticatedShell } from "@/components/layout/authenticated-shell";

export default function ShellPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <AuthenticatedShell
      user={{
        name: "Aarav Mehta",
        email: "aarav@example.test",
        role: "learner",
        initials: "AM",
      }}
    >
      <section className="preview-intro" aria-label="Dashboard preview">
        <p className="eyebrow">Your learning studio</p>
        <h2 className="terraform-editorial">
          A little more clarity, every day.
        </h2>
        <p>
          This route is a development-only layout preview. Its sample identity
          and content never ship as an authenticated experience.
        </p>
        <div className="preview-actions">
          <Link href="/learn/courses">Explore courses</Link>
          <Link href="/sandbox">Open sandbox</Link>
        </div>
      </section>
    </AuthenticatedShell>
  );
}
