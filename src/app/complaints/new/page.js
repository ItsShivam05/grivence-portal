import { requireRole } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import ComplaintForm from "@/features/complaints/components/ComplaintForm";

export const metadata = { title: "File a Complaint" };

export default async function NewComplaintPage() {
  await requireRole(ROLES.CITIZEN);
  return (
    <div>
      <h1 className="text-2xl font-semibold">File a complaint</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">
        Your draft is saved automatically. The photo is checked for duplicates and editing before routing.
      </p>
      <ComplaintForm />
    </div>
  );
}
