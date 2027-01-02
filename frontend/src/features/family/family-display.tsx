import { Check } from "lucide-react";
import type { FamilyRole } from "./family-service";

export function roleLabel(role: FamilyRole) { return ({ owner: "Primary buyer · Owner", co_buyer: "Co-buyer", reviewer: "Reviewer", viewer: "View-only advisor" })[role]; }
export function GroupRoleTag({ role }: { role: FamilyRole }) { return <span className={`family-role family-role-${role}`}>{roleLabel(role)}</span>; }
export function familyPermissionLabels(role: FamilyRole) {
  const permissions = role === "owner" ? ["View", "Comment", "Edit", "Approve", "Manage access"] : role === "co_buyer" ? ["View", "Comment", "Edit", "Approve"] : role === "reviewer" ? ["View", "Comment"] : ["View"];
  return permissions.map((label) => <span className="family-permission" key={label}><Check size={12} /> {label}</span>);
}
