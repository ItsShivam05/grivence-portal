import Link from "next/link";
import Image from "next/image";
import { StatusBadge, PriorityBadge, FlagBadges } from "@/components/ui/Badge";
import { CATEGORIES, TIME_ZONE } from "@/lib/constants";

// Presentational component: receives everything via props.
export default function ComplaintCard({ complaint, showFlags = false }) {
  const { id, title, imageUrl, status, priority, category, createdAt, department } = complaint;
  return (
    <li className="group animate-fade-in overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
      <Link href={`/complaints/${id}`} className="flex gap-4 p-4">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-md">
          <Image src={imageUrl} alt="" width={96} height={96} className="h-24 w-24 object-cover transition-transform duration-300 group-hover:scale-110" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-medium text-slate-900 group-hover:text-blue-700">{title}</h3>
          <p className="mt-1 text-xs text-slate-500">
            {CATEGORIES[category]?.label} · {department} · {new Date(createdAt).toLocaleDateString("en-IN", { timeZone: TIME_ZONE })}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <StatusBadge status={status} />
            <PriorityBadge priority={priority} />
            {showFlags && <FlagBadges complaint={complaint} />}
          </div>
        </div>
      </Link>
    </li>
  );
}
