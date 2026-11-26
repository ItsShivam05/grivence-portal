import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listComplaints } from "@/features/complaints/queries";
import ComplaintCard from "@/features/complaints/components/ComplaintCard";
import Button from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { STATUSES, STATUS_LABELS } from "@/lib/constants";

export const metadata = { title: "My Complaints" };

// Server Component + SSR: data is fetched on the server for every request (reads cookies).
export default async function MyComplaintsPage({ searchParams }) {
  const user = await requireUser();
  const { status = "" } = await searchParams; // query parameter handling
  const complaints = await listComplaints(user, { status });

  const tabs = [["", "All"], ...STATUSES.map((s) => [s, STATUS_LABELS[s]])];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">My complaints</h1>
        <Button href="/complaints/new">+ New complaint</Button>
      </div>

      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        {tabs.map(([value, label]) => (
          <Link
            key={label}
            href={value ? `/complaints?status=${value}` : "/complaints"}
            aria-current={status === value ? "page" : undefined}
            className={`rounded-full px-3 py-1 text-sm ${status === value ? "bg-blue-700 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {complaints.length === 0 ? (
        <EmptyState title="No complaints here yet.">
          <Link href="/complaints/new" className="text-blue-700 underline">File your first complaint</Link>
        </EmptyState>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {complaints.map((c) => (
            <ComplaintCard key={c.id} complaint={c} />
          ))}
        </ul>
      )}
    </div>
  );
}
