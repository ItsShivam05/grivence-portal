import { StatusBadge } from "@/components/ui/Badge";
import { TIME_ZONE } from "@/lib/constants";

export default function StatusTimeline({ updates }) {
  return (
    <ol className="relative space-y-4 border-l border-slate-200 pl-5">
      {updates.map((u) => (
        <li key={u.id} className="relative">
          <span className="absolute -left-[26px] top-1 h-3 w-3 rounded-full border-2 border-white bg-blue-700" aria-hidden="true" />
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={u.status} />
            <time className="text-xs text-slate-500" dateTime={u.createdAt.toISOString()}>
              {u.createdAt.toLocaleString("en-IN", { timeZone: TIME_ZONE })}
            </time>
          </div>
          {u.note && <p className="mt-1 text-sm text-slate-700">{u.note}</p>}
          <p className="text-xs text-slate-400">by {u.user.name}</p>
        </li>
      ))}
    </ol>
  );
}
