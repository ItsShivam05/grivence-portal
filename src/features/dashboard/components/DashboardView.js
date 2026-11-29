"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useComplaints, useUpdateStatus } from "../hooks/useComplaints";
import { useDebounce } from "@/hooks/useDebounce";
import { useToast } from "@/context/ToastContext";
import StatusSelect from "./StatusSelect";
import Card from "@/components/ui/Card";
import { PriorityBadge, FlagBadges } from "@/components/ui/Badge";
import { Spinner, EmptyState, ErrorState } from "@/components/ui/States";
import { CATEGORIES, STATUS_LABELS, TIME_ZONE } from "@/lib/constants";

// Code splitting: the chart code is loaded only when needed.
const StatsBars = dynamic(() => import("./StatsBars"), { loading: () => <Spinner label="Loading chart…" /> });

const PRIORITY_ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2 };
const SORTS = {
  priority: (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  authenticity: (a, b) => a.authenticity - b.authenticity,
};
const STAT_TONE = { SUBMITTED: "text-slate-700", IN_PROGRESS: "text-blue-700", RESOLVED: "text-green-700", REJECTED: "text-red-600" };

function SkeletonRows() {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex animate-pulse gap-4 rounded-lg border border-slate-100 bg-white p-4">
          <div className="h-4 w-1/3 rounded bg-slate-200" />
          <div className="h-4 w-1/5 rounded bg-slate-200" />
          <div className="ml-auto h-4 w-24 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

function AuthenticityPill({ score }) {
  const tone = score >= 80 ? "bg-green-100 text-green-800" : score >= 60 ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800";
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone}`}>{score}</span>;
}

export default function DashboardView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { notify } = useToast();

  // Filters live in the URL (shareable, survive reloads).
  const filters = {
    status: searchParams.get("status") ?? "",
    flagged: searchParams.get("flagged") ?? "",
    q: searchParams.get("q") ?? "",
  };
  const [sortBy, setSortBy] = useState("priority");
  const [search, setSearch] = useState(filters.q);
  const debouncedSearch = useDebounce(search);

  const setParam = useCallback(
    (key, value) => {
      const params = new URLSearchParams(searchParams);
      if (value) params.set(key, value);
      else params.delete(key);
      router.replace(`${pathname}?${params}`, { scroll: false });
    },
    [searchParams, router, pathname]
  );

  useEffect(() => {
    if (debouncedSearch !== search) return; // stale value, e.g. right after "Clear filters"
    if (debouncedSearch !== (searchParams.get("q") ?? "")) setParam("q", debouncedSearch);
  }, [debouncedSearch, search, searchParams, setParam]);

  // Two cached queries: everything (for the stat cards) and the filtered table.
  const all = useComplaints({});
  const { data: complaints = [], isLoading, isError, error, refetch, isFetching } = useComplaints(filters);
  const updateStatus = useUpdateStatus();

  // Derived data – memoised so it is recomputed only when the lists change.
  const sorted = useMemo(() => [...complaints].sort(SORTS[sortBy]), [complaints, sortBy]);
  const allList = useMemo(() => all.data ?? [], [all.data]);
  const counts = useMemo(
    () => allList.reduce((acc, c) => ({ ...acc, [c.status]: (acc[c.status] ?? 0) + 1 }), {}),
    [allList]
  );
  const flaggedCount = useMemo(() => allList.filter((c) => c.isDuplicate || c.isSuspicious).length, [allList]);

  function changeStatus(complaint, status) {
    if (status === "REJECTED" && !window.confirm(`Reject “${complaint.title}”? The citizen will be notified.`)) return;
    updateStatus.mutate(
      { id: complaint.id, status },
      {
        onSuccess: () => notify(`Marked as ${STATUS_LABELS[status]}`),
        onError: (err) => notify(err.message, "error"),
      }
    );
  }

  const clearFilters = () => {
    setSearch("");
    router.replace(pathname, { scroll: false });
  };
  const hasFilters = filters.status || filters.flagged || filters.q;

  return (
    <div className="space-y-6">
      {/* Clickable stat cards act as quick filters */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {Object.entries(STATUS_LABELS).map(([key, label]) => {
          const active = filters.status === key;
          return (
            <button key={key} type="button" aria-pressed={active}
              onClick={() => setParam("status", active ? "" : key)}
              className={`rounded-lg border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md
                ${active ? "border-blue-600 ring-2 ring-blue-600/20" : "border-slate-200"}`}>
              <p className="text-xs text-slate-500">{label}</p>
              <p className={`text-2xl font-semibold ${STAT_TONE[key]}`}>{counts[key] ?? 0}</p>
            </button>
          );
        })}
        <button type="button" aria-pressed={filters.flagged === "true"}
          onClick={() => setParam("flagged", filters.flagged === "true" ? "" : "true")}
          className={`col-span-2 rounded-lg border bg-red-50 p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md md:col-span-1
            ${filters.flagged === "true" ? "border-red-500 ring-2 ring-red-500/20" : "border-red-100"}`}>
          <p className="text-xs text-red-700">⚠ Flagged</p>
          <p className="text-2xl font-semibold text-red-600">{flaggedCount}</p>
        </button>
      </div>

      <Card>
        <h2 className="mb-3 text-sm font-semibold text-slate-700">Status breakdown</h2>
        <StatsBars counts={counts} total={allList.length} />
      </Card>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3" role="search">
        <div className="relative w-full sm:w-64">
          <label htmlFor="search" className="sr-only">Search by title</label>
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">🔍</span>
          <input id="search" type="search" placeholder="Search by title…" value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/30" />
        </div>
        <StatusSelect id="status-filter" label="Filter by status" includeAll value={filters.status}
          onChange={(v) => setParam("status", v)} />
        <label htmlFor="sort" className="sr-only">Sort by</label>
        <select id="sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm">
          <option value="priority">Sort: priority</option>
          <option value="newest">Sort: newest</option>
          <option value="authenticity">Sort: least authentic</option>
        </select>
        {hasFilters && (
          <button type="button" onClick={clearFilters} className="animate-fade-in text-sm text-blue-700 hover:underline">
            Clear filters
          </button>
        )}
        <button type="button" onClick={() => { refetch(); all.refetch(); }} disabled={isFetching}
          className="ml-auto flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-60">
          <span aria-hidden="true" className={isFetching ? "animate-spin" : ""}>⟳</span>
          {isFetching ? "Refreshing" : "Refresh"}
        </button>
      </div>

      {isLoading ? (
        <SkeletonRows />
      ) : isError ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : sorted.length === 0 ? (
        <EmptyState title="No complaints match these filters.">
          {hasFilters && <button onClick={clearFilters} className="text-blue-700 underline">Clear filters</button>}
        </EmptyState>
      ) : (
        <div className={`overflow-x-auto rounded-lg border border-slate-200 bg-white transition-opacity ${isFetching ? "opacity-70" : ""}`}>
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <caption className="sr-only">Complaints assigned to your department</caption>
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Complaint</th>
                <th scope="col" className="px-4 py-3">Category</th>
                <th scope="col" className="px-4 py-3">Flags</th>
                <th scope="col" className="px-4 py-3">Authenticity</th>
                <th scope="col" className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((c) => (
                <tr key={c.id} className={`align-top transition-colors hover:bg-blue-50/40 ${c.isSuspicious ? "border-l-4 border-l-red-400" : ""}`}>
                  <td className="px-4 py-3">
                    <Link href={`/complaints/${c.id}`} className="font-medium text-blue-700 hover:underline">{c.title}</Link>
                    <p className="text-xs text-slate-500">by {c.citizen?.name} · {new Date(c.createdAt).toLocaleDateString("en-IN", { timeZone: TIME_ZONE })}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{CATEGORIES[c.category]?.label}</p>
                    <PriorityBadge priority={c.priority} />
                  </td>
                  <td className="space-x-1 px-4 py-3"><FlagBadges complaint={c} /></td>
                  <td className="px-4 py-3"><AuthenticityPill score={c.authenticity} /></td>
                  <td className="px-4 py-3">
                    <StatusSelect id={`status-${c.id}`} value={c.status} onChange={(s) => changeStatus(c, s)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-400">
            Showing {sorted.length} complaint{sorted.length === 1 ? "" : "s"} · auto-refreshes every minute
          </p>
        </div>
      )}
    </div>
  );
}
