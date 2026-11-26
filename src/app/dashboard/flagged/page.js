import { requireRole } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import { listComplaints } from "@/features/complaints/queries";
import ComplaintCard from "@/features/complaints/components/ComplaintCard";
import { EmptyState } from "@/components/ui/States";

export const metadata = { title: "Flagged complaints" };

// Server-side rendered list of complaints the AI flagged as duplicate or suspicious.
export default async function FlaggedPage() {
  const user = await requireRole(ROLES.OFFICER, ROLES.ADMIN);
  const complaints = await listComplaints(user, { flagged: "true" });

  if (complaints.length === 0) return <EmptyState title="Nothing flagged – all clear! 🎉" />;

  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {complaints.map((c) => (
        <ComplaintCard key={c.id} complaint={c} showFlags />
      ))}
    </ul>
  );
}
